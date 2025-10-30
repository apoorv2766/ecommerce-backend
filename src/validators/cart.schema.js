import Joi from 'joi';
export const addCartItemSchema = Joi.object({
  body: Joi.object({
    productId: Joi.string().required(),
    quantity: Joi.number().integer().min(1).required()
  })
});
export const removeCartItemSchema = Joi.object({
  params: Joi.object({ productId: Joi.string().required() })
});
