import { Injectable } from '@nestjs/common';
import Bull, { Job } from 'bull';
import { QueueManager } from '../task/queue.manager';
import { QueueStatus, JobInfo, MonitorJobStatus } from './interface';

@Injectable()
export class QueueMonitorService {
    private readonly cacheTTL = 5000; // 5秒缓存
    private statusCache: Record<string, QueueStatus> = {};
    private lastUpdated: Record<string, number> = {};

    // 获取所有队列摘要状态
    async getAllQueuesStatus(): Promise<QueueStatus[]> {
        const queueNames = QueueManager.listQueues();
        const statuses: QueueStatus[] = [];

        for (const name of queueNames) {
            statuses.push(await this.getQueueStatus(name));
        }

        return statuses;
    }

    // 获取单个队列详情
    async getQueueJobs(
        queueName: string,
        status?: MonitorJobStatus,
        limit = 100
    ): Promise<JobInfo[]> {
        const queue = QueueManager.getQueue(queueName);

        // 如果提供了状态，则只获取该状态的作业；否则获取所有状态的作业
        if (status) {
            const bullStatuses: Bull.JobStatus[] = [status as Bull.JobStatus];
            const jobs = await queue.getJobs(bullStatuses, 0, limit);
            return Promise.all(jobs.map(job => this.formatJobInfo(job)));
        } else {
            // 获取所有状态的作业
            const allStatuses: Bull.JobStatus[] = ['active', 'waiting', 'completed', 'failed', 'delayed'];

            // 并行获取所有状态的作业
            const jobsPromises = allStatuses.map(status =>
                queue.getJobs([status], 0, limit)
            );

            const jobsArrays = await Promise.all(jobsPromises);
            const allJobs = jobsArrays.flat();

            // 限制返回的作业数量
            const limitedJobs = allJobs.slice(0, limit);

            // 格式化作业信息
            return Promise.all(limitedJobs.map(job => this.formatJobInfo(job)));
        }
    }
    // 获取特定作业详情
    async getJobDetails(queueName: string, jobId: string): Promise<JobInfo> {
        const queue = QueueManager.getQueue(queueName);

        // 直接通过ID获取作业
        const job = await queue.getJob(jobId);

        if (!job) {
            throw new Error(`作业 ${jobId} 未找到`);
        }

        return this.formatJobInfo(job);
    }
    // 获取单个队列状态
    private async getQueueStatus(queueName: string): Promise<QueueStatus> {
        const now = Date.now();

        // 使用缓存避免频繁查询Redis
        if (this.statusCache[queueName] &&
            (now - this.lastUpdated[queueName] < this.cacheTTL)) {
            return this.statusCache[queueName];
        }

        const queue = QueueManager.getQueue(queueName);

        const counts = await queue.getJobCounts();
        const status: QueueStatus = {
            name: queueName,
            waiting: counts.waiting || 0,
            active: counts.active || 0,
            completed: counts.completed || 0,
            failed: counts.failed || 0,
            delayed: counts.delayed || 0,
            lastUpdated: new Date()
        };

        // 更新缓存
        this.statusCache[queueName] = status;
        this.lastUpdated[queueName] = now;

        return status;
    }

    // 格式化作业信息
    private async formatJobInfo(job: Job): Promise<JobInfo> {
        let progress = 0;

        try {
            const progressValue = job.progress;
            if (typeof progressValue === 'number') {
                progress = progressValue;
            } else if (typeof progressValue === 'object' &&
                progressValue !== null &&
                'percent' in progressValue) {
                progress = (progressValue as any).percent;
            }
        } catch (error) {
            console.warn('Error getting job progress:', error);
        }

        // 异步获取作业状态
        const status = await job.getState();

        return {
            id: job.id.toString(),
            timestamp: new Date(job.timestamp),
            data: job.data,
            status: status as MonitorJobStatus,
            progress,
            failedReason: job.failedReason || undefined
        };
    }

    // 删除单个任务
    async removeJob(queueName: string, jobId: string): Promise<void> {
        const queue = QueueManager.getQueue(queueName);
        const job = await queue.getJob(jobId);

        if (!job) {
            throw new Error(`作业 ${jobId} 未找到`);
        }

        await job.remove();
    }

    // 清除队列中所有任务（根据状态筛选）
    async removeAllJobs(queueName: string, status?: MonitorJobStatus): Promise<number> {
        const queue = QueueManager.getQueue(queueName);

        if (status) {
            // 如果指定了状态，只删除该状态的作业
            const bullStatuses: Bull.JobStatus[] = [status as Bull.JobStatus];
            const jobs = await queue.getJobs(bullStatuses);
            await Promise.all(jobs.map(job => job.remove()));
            return jobs.length;
        } else {
            // 如果没有指定状态，删除所有状态的作业
            const allStatuses: Bull.JobStatus[] = ['active', 'waiting', 'completed', 'failed', 'delayed'];
            let totalCount = 0;

            for (const status of allStatuses) {
                const jobs = await queue.getJobs([status]);
                await Promise.all(jobs.map(job => job.remove()));
                totalCount += jobs.length;
            }

            return totalCount;
        }
    }
}