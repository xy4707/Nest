import { Module } from '@nestjs/common';
import { QueueMonitorController } from './queue.monitor.controller';
import { QueueMonitorService } from './queue.monitor.service';
import { TaskModule } from '../task/task.module';

@Module({
  imports: [TaskModule],
  controllers: [QueueMonitorController],
  providers: [QueueMonitorService]
})
export class QueueMonitorModule { }