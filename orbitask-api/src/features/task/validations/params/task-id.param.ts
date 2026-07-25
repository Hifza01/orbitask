import * as Joi from "joi";
import { Task } from "../../entities/task.entity";

export const taskIdExternal = async (value) => {
  const task = await Task.findOne({
    where: { id: value },
  });

  if (!task) {
    throw new Joi.ValidationError(
      "any.invalid-task-id",
      [
        {
          message: "task not found",
          path: ["id"],
          type: "any.invalid-task-id",
          context: {
            key: "id",
            label: "id",
            value,
          },
        },
      ],
      value,
    );
  }
  return task;
};

export const taskIdParamSchema = Joi.number()
  .required()
  .external(taskIdExternal);
