import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Query,
  Put,
  Res,
} from "@nestjs/common";
import { TaskService } from "./task.service";
import { CreateTaskDto } from "./dto/create-task.dto";
import { UpdateTaskDto } from "./dto/update-task.dto";
import { JwtAuthGuard } from "src/cores/guards/jwt-auth.guard";
import { JoiValidationParamPipe } from "src/cores/validators/pipes/joi-validation-param.pipe";
import { createTaskSchema } from "./validations/requests/create-task.request";
import { taskIdParamSchema } from "./validations/params/task-id.param";
import { Task } from "./entities/task.entity";
import { UpdateTaskStatusApprovalDto } from "./dto/update-task-status-approval.dto";
import { updateTaskStatusApprovalSchema } from "./validations/requests/update-task-status-approval.request";
import { updateTaskStatusSchema } from "./validations/requests/update-task-status.request";
import { UpdateTaskStatusDto } from "./dto/update-task-status.dto";
import { CurrentUser } from "src/cores/decorators/current-user.decorator";
import { User } from "../user/entities/user.entity";

@Controller()
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationParamPipe(createTaskSchema))
    createTaskDto: CreateTaskDto,
  ) {
    return this.taskService.create(createTaskDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query: any, @CurrentUser() user: User) {
    return this.taskService.findAll(query, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get("pending")
  findAllPending(@Query() query: any) {
    return this.taskService.findAllPending(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get("approve")
  findAllApprove(@Query() query: any) {
    return this.taskService.findAllApprove(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get(":id")
  findOne(
    @Param("id", new JoiValidationParamPipe(taskIdParamSchema))
    task: Task,
  ) {
    return this.taskService.findOne(task);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id")
  update(
    @Param("id", new JoiValidationParamPipe(taskIdParamSchema))
    task: Task,
    @Body(new JoiValidationParamPipe(createTaskSchema))
    updateTaskDto: UpdateTaskDto,
  ) {
    return this.taskService.update(task, updateTaskDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id/status")
  updateStatus(
    @Param("id", new JoiValidationParamPipe(taskIdParamSchema))
    task: Task,
    @Body(new JoiValidationParamPipe(updateTaskStatusSchema))
    updateTaskStatusDto: UpdateTaskStatusDto,
  ) {
    return this.taskService.updateStatus(task, updateTaskStatusDto);
  }

  @UseGuards(JwtAuthGuard)
  @Put(":id/status-approval")
  updateStatusApproval(
    @Param("id", new JoiValidationParamPipe(taskIdParamSchema))
    task: Task,
    @Body(new JoiValidationParamPipe(updateTaskStatusApprovalSchema))
    updateTaskStatusApprovalDto: UpdateTaskStatusApprovalDto,
  ) {
    return this.taskService.updateStatusApproval(
      task,
      updateTaskStatusApprovalDto,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  remove(
    @Param("id", new JoiValidationParamPipe(taskIdParamSchema))
    task: Task,
  ) {
    return this.taskService.remove(task);
  }

  @UseGuards(JwtAuthGuard)
  @Get("report/pdf")
  async pdf(
    @Res() res,
    @Query("month") month?: string,
    @Query("year") year?: string,
    @Query("type") type?: string,
  ) {
    // Kirim data query ke service
    return this.taskService.generateTaskReport(res, { month, year, type });
  }
}
