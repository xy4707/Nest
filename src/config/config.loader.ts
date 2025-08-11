import * as fs from 'fs';
import * as path from 'path';

export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
}

export interface AppConfig {
  redis: RedisConfig;
  defaultQueue: string;
}

export const loadConfig = (): AppConfig => {
  const configPath = path.resolve(__dirname, '../../config.json');
  const rawConfig = fs.readFileSync(configPath, 'utf8');
  return JSON.parse(rawConfig);
};