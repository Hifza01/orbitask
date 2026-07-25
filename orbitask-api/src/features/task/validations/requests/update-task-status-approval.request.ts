import * as Joi from "joi";
import TaskStatusApprovalEnum from "../../enums/task-status-approval.enum";
import TaskStatusEnum from "../../enums/task-status.enum";
import { User } from "src/features/user/entities/user.entity";

export const updateTaskStatusApprovalSchema = Joi.object({
  status_approval: Joi.number()
    .required()
    .valid(TaskStatusApprovalEnum.APPROVE, TaskStatusApprovalEnum.REJECT),
  status: Joi.number().required().valid(TaskStatusEnum.TODO).allow(null),
  approved_by: Joi.number()
    .required()
    .external(async (value) => {
      const user = await User.findOne({
        where: { id: value },
      });
      if (!user) {
        throw new Joi.ValidationError(
          "any.invalid-user-id",
          [
            {
              message: "User not found",
              path: ["id"],
              type: "any.invalid-user-id",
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
    }),
  approved_at: Joi.date().required(),
});
