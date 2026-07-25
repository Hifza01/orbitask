import * as Joi from "joi";
import TaskStatusEnum from "../../enums/task-status.enum";

export const updateTaskStatusSchema = Joi.object({
  status: Joi.number()
    .required()
    .valid(
      TaskStatusEnum.TODO,
      TaskStatusEnum.IN_PROGRESS,
      TaskStatusEnum.DONE,
      TaskStatusEnum.BACKLOG,
    ),
});
