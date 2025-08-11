import { Controller, Get, Post, Param, Query, Delete, HttpCode } from '@nestjs/common';
import { QueueMonitorService } from './queue.monitor.service';
import { QueueStatus, JobInfo } from './interface';

@Controller('queues')
export class QueueMonitorController {
  constructor(private readonly monitorService: QueueMonitorService) { }

  // 获取所有队列摘要状态
  @Get()
  async getAllQueuesStatus(): Promise<QueueStatus[]> {
    return this.monitorService.getAllQueuesStatus();
  }

  // 获取特定队列的作业详情
  @Get(':queueName/jobs')
  async getQueueJobs(
    @Param('queueName') queueName: string,
    @Query('status') status?: 'active' | 'waiting' | 'completed' | 'failed' | 'delayed',
    @Query('limit') limit: number = 100
  ): Promise<JobInfo[]> {
    return this.monitorService.getQueueJobs(queueName, status, limit);
  }

  // 获取特定作业详情
  @Get(':queueName/job/:jobId')
  async getJobDetails(
    @Param('queueName') queueName: string,
    @Param('jobId') jobId: string
  ): Promise<JobInfo> {
    return this.monitorService.getJobDetails(queueName, jobId);
  }
  @Delete(':queueName/job/:jobId')
  @HttpCode(204)
  async removeJob(
    @Param('queueName') queueName: string,
    @Param('jobId') jobId: string
  ): Promise<void> {
    return this.monitorService.removeJob(queueName, jobId);
  }

  // 清除队列中所有任务
  @Delete(':queueName/jobs')
  @HttpCode(200)
  async removeAllJobs(
    @Param('queueName') queueName: string,
    @Query('status') status?: 'active' | 'waiting' | 'completed' | 'failed' | 'delayed'
  ): Promise<{ count: number }> {
    const count = await this.monitorService.removeAllJobs(queueName, status);
    return { count };
  }
}

