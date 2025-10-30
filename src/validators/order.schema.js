import Joi from 'joi';
export const checkoutSchema = Joi.object({}); // no body needed, but keep placeholder
export const paySchema = Joi.object({
  params: Joi.object({ id: Joi.string().required() })
});
