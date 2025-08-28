import Joi from 'joi';

export const rateUpsertSchema = Joi.object({
  symbol: Joi.string().trim().uppercase().required(),
  type: Joi.string().valid('fiat', 'crypto').required(),
  against: Joi.string().trim().uppercase().default('USD'),
  value: Joi.number().positive().required(),
  source: Joi.string().default('manual')
});
