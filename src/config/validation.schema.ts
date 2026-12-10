


//checks whether the environment variables are valid when the application starts.

import  Joi from 'joi';

export const validationSchema = Joi.object({
  PORT: Joi.number().default(3001),

  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),

  FRONTEND_URL: Joi.string()
    .uri()
    .default('http://localhost:3000'),
});
