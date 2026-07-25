import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Query,
  Param,
} from "@nestjs/common";
import { CommentService } from "./comment.service";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { JwtAuthGuard } from "src/cores/guards/jwt-auth.guard";
import { JoiValidationParamPipe } from "src/cores/validators/pipes/joi-validation-param.pipe";
import { createCommentSchema } from "./validations/requests/create-comment.request";
import { CurrentUser } from "src/cores/decorators/current-user.decorator";
import { User } from "../user/entities/user.entity";
import { taskIdParamSchema } from "../task/validations/params/task-id.param";
import { Task } from "../task/entities/task.entity";

@Controller()
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(
    @Body(new JoiValidationParamPipe(createCommentSchema))
    createCommentDto: CreateCommentDto,
    @Param("taskId", new JoiValidationParamPipe(taskIdParamSchema))
    task: Task,
    @CurrentUser() user: User,
  ) {
    return this.commentService.create(task, createCommentDto, user);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAll(
    @Param("taskId", new JoiValidationParamPipe(taskIdParamSchema))
    task: Task,
    @Query() query,
  ) {
    return this.commentService.findAll(task, query);
  }
}
