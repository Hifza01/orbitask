import * as Joi from "joi";
import UserRoleEnum from "../../enums/user-role.enum";

export const updateUserSchema = Joi.object({
  username: Joi.string().required(),
  role: Joi.number().optional().valid(UserRoleEnum.USER, UserRoleEnum.ADMIN),
});
