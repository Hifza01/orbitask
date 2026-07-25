import * as Joi from "joi";
import { Comment } from "../../entities/comment.entity";

export const commentIdParamSchema = Joi.number()
  .required()
  .external(async (value) => {
    const comment = await Comment.findByPk(value);
    if (!comment) {
      throw new Joi.ValidationError(
        "any.invalid-comment-id",
        [
          {
            message: "comment not found",
            path: ["id"],
            type: "any.invalid-comment-id",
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
  });
