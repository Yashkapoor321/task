import Joi from "joi";

export const createPostSchema = Joi.object({
  userId: Joi.string().required(),
  postName: Joi.string().min(1).max(200).required(),
  description: Joi.string().min(1).required(),
  uploadTime: Joi.date().optional(),
  tags: Joi.alternatives().try(Joi.array().items(Joi.string()), Joi.string()).optional()
});
