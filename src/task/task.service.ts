import { Injectable } from '@nestjs/common';
import { QueueManager } from './queue.manager';
import { loadConfig } from '../config/config.loader';

@Injectable()
export class TaskService {
  private readonly defaultQueue: string;

  constructor() {
    this.defaultQueue = loadConfig().defaultQueue;
  }

  async addTask(taskType: string, payload: any) {
    const queue = QueueManager.getQueue(taskType || this.defaultQueue);
    await queue.add(payload);
    return { 
      success: true,
      queue: taskType,
      jobId: Date.now().toString(36) + Math.random().toString(36).slice(2)
    };
  }
}