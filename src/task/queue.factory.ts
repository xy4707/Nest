import Bull from 'bull';
import { loadConfig } from '../config/config.loader';

const config = loadConfig();

export const createBullQueue = (name: string): Bull.Queue => {
  return new Bull(name, {
    redis: {
      host: config.redis.host,
      port: config.redis.port,
      password: config.redis.password
    },
    defaultJobOptions: {
      removeOnComplete: false, // 禁止自动删除完成的任务
      removeOnFail: false,    // 禁止自动删除失败的任务
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    },
  });
};