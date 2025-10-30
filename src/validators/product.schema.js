import Joi from 'joi';
export const createProductSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().required(),
    description: Joi.string().allow('').optional(),
    price: Joi.number().positive().required(),
    availableStock: Joi.number().integer().min(0).required()
  })
});

export const updateProductSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().optional(),
    description: Joi.string().allow('').optional(),
    price: Joi.number().positive().optional(),
    availableStock: Joi.number().integer().min(0).optional()
  }),
  params: Joi.object({ id: Joi.string().required() })
});
