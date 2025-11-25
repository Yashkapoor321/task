import Joi from "joi";

export const signupSchema = Joi.object({
  name: Joi.string().min(2).max(18).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(12).required()
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});
