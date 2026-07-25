import { Injectable } from "@nestjs/common";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { InjectModel } from "@nestjs/sequelize";
import { Comment } from "./entities/comment.entity";
import { ResponseHelper } from "src/cores/helpers/response.helper";
import { Sequelize } from "sequelize-typescript";
import { QueryBuilderHelper } from "src/cores/helpers/query-builder.helper";
import { User } from "../user/entities/user.entity";
import { Task } from "../task/entities/task.entity";

@Injectable()
export class CommentService {
  constructor(
    @InjectModel(Comment)
    private commentModel: typeof Comment,
    private response: ResponseHelper,
    private sequelize: Sequelize,
  ) {}

  async create(task: Task, createCommetDto: CreateCommentDto, user: User) {
    const transaction = await this.sequelize.transaction();
    try {
      const comment = await this.commentModel.create(
        {
          task_id: task.id,
          ...createCommetDto,
          user_id: user.id,
        },
        { transaction },
      );

      await transaction.commit();
      return this.response.success(comment, 200, "Successfully create comment");
    } catch (error) {
      await transaction.rollback();
      return this.response.fail(error, 400);
    }
  }

  async findAll(task: Task, query: any) {
    try {
      const { count, data } = await new QueryBuilderHelper(
        this.commentModel,
        query,
      )
        .load("user")
        .where({ task_id: task.id })
        .getResult();

      const result = {
        count: count,
        comments: data,
      };

      return this.response.success(result, 200, "Successfully get comments");
    } catch (error) {
      return this.response.fail(error, 400);
    }
  }
}
