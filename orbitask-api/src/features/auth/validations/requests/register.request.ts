import * as Joi from "joi";
import { JoiException } from "src/cores/helpers/joi-exception.helper";
import { User } from "src/features/user/entities/user.entity";

export const registerSchema = Joi.object({
  username: Joi.string()
    .allow("", null)
    .external(async (value, helper) => {
      if (value) {
        const user = await User.findOne({
          where: { username: value },
        });

        if (user) {
          throw JoiException.handle("Username already exists", helper);
        }
      }
      return value;
    }),
  password: Joi.string().min(8),
}).options({ abortEarly: false });
