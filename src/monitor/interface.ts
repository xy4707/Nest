export type MonitorJobStatus = 'completed' | 'waiting' | 'active' | 'delayed' | 'failed';

export interface QueueStatus {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  lastUpdated: Date;
}

export interface JobInfo {
  id: string;
  timestamp: Date;
  data: any;
  status: MonitorJobStatus;
  progress?: number;
  failedReason?: string;
}