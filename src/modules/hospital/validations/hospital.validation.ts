import Joi from 'joi'

import { i18next } from '@/utils/i18n'

export const createHospital = Joi.object().keys({
  name: Joi.string()
    .trim()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'name' }),
      'string.empty': i18next.t('validations.empty', { resource: 'name' }),
    }),
  province: Joi.string()
    .trim()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'province' }),
      'string.empty': i18next.t('validations.empty', { resource: 'province' }),
    }),
})

export const updateHospital = Joi.object().keys({
  name: Joi.string()
    .trim()
    .messages({
      'string.empty': i18next.t('validations.empty', { resource: 'name' }),
    }),
  province: Joi.string()
    .trim()
    .messages({
      'string.empty': i18next.t('validations.empty', { resource: 'province' }),
    }),
})
