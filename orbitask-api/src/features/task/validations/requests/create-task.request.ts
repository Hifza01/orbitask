import * as Joi from "joi";
import { User } from "src/features/user/entities/user.entity";

export const createTaskSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  user_id: Joi.number()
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
  category: Joi.number().required(),
  priority: Joi.number().required(),
  due_date: Joi.date().required(),
  reported_address: Joi.string().optional().allow(null),
  reported_by: Joi.string().optional().allow(null),
});
