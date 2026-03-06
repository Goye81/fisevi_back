import Joi from 'joi'

import { i18next } from '@/utils/i18n'

export const createLevel = Joi.object().keys({
  programId: Joi.number()
    .integer()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'programId' }),
      'number.integer': i18next.t('validations.integer', { resource: 'programId' }),
    }),
  weeks: Joi.number()
    .integer()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'weeks' }),
      'number.integer': i18next.t('validations.integer', { resource: 'weeks' }),
    }),
  minChallenges: Joi.number()
    .integer()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'minChallenges' }),
      'number.integer': i18next.t('validations.integer', { resource: 'minChallenges' }),
    }),
})

export const updateLevel = Joi.object().keys({
  programId: Joi.number()
    .integer()
    .messages({
      'number.integer': i18next.t('validations.integer', { resource: 'programId' }),
    }),
  weeks: Joi.number()
    .integer()
    .min(0)
    .max(54)
    .messages({
      'number.base': i18next.t('validations.number', { resource: 'weeks' }),
      'number.min': i18next.t('validations.interval', { resource: 'weeks', min: 0, max: 54 }),
      'number.max': i18next.t('validations.interval', { resource: 'weeks', min: 0, max: 54 }),
      'number.integer': i18next.t('validations.integer', { resource: 'weeks' }),
    }),
  minChallenges: Joi.number()
    .integer()
    .min(0)
    .max(36)
    .messages({
      'number.base': i18next.t('validations.number', { resource: 'minChallenges' }),
      'number.min': i18next.t('validations.interval', { resource: 'minChallenges', min: 0, max: 36 }),
      'number.max': i18next.t('validations.interval', { resource: 'minChallenges', min: 0, max: 36 }),
      'number.integer': i18next.t('validations.integer', { resource: 'minChallenges' }),
    }),
})

export const reorderExercises = Joi.object().keys({
  exercises: Joi.array().items({
    id: Joi.number()
      .integer()
      .required()
      .messages({
        'any.required': i18next.t('validations.required', { resource: 'id' }),
        'number.integer': i18next.t('validations.integer', { resource: 'id' }),
      }),
    order: Joi.number()
      .integer()
      .required()
      .messages({
        'any.required': i18next.t('validations.required', { resource: 'order' }),
        'number.integer': i18next.t('validations.integer', { resource: 'order' }),
      }),
  }),
})
