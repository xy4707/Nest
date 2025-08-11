import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TaskModule } from './task/task.module';
import { QueueMonitorModule } from './monitor/queue.monitor.module'; // 新增
@Module({
  imports: [
    TaskModule,
    QueueMonitorModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
