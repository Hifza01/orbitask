import * as Joi from "joi";
import { Task } from "src/features/task/entities/task.entity";

export const createCommentSchema = Joi.object({
  content: Joi.string().required(),
});
