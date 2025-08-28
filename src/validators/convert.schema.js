import Joi from 'joi';

export const convertSchema = Joi.object({
  from: Joi.string().trim().uppercase().required(),
  to: Joi.string().trim().uppercase().disallow(Joi.ref('from')).required(),
  amount: Joi.number().positive().precision(8).required()
});
