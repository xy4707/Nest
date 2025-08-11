import { Controller, Post, Body } from '@nestjs/common';
import { TaskService } from './task.service';

@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  async createTask(
    @Body('type') type: string,
    @Body('data') data: any
  ) {
    return this.taskService.addTask(type, data);
  }
  
}