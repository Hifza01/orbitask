import * as Joi from "joi";
import { User } from "src/features/user/entities/user.entity";

export const userIdExternal = async (value) => {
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

  return user;
};

export const userIdParamSchema = Joi.number()
  .required()
  .external(userIdExternal);
