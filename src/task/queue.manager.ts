import Bull from 'bull';
import { createBullQueue } from './queue.factory';

export class QueueManager {
  private static queues: Record<string, Bull.Queue> = {}; 
  static getQueue(queueName: string): Bull.Queue {
    if (!this.queues[queueName]) {
      this.queues[queueName] = createBullQueue(queueName);
    }
    return this.queues[queueName];
  }

  static listQueues(): string[] {
    return Object.keys(this.queues);
  }
}