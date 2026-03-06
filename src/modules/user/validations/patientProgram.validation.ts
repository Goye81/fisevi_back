import JoiBase from 'joi'
import JoiDate from '@joi/date'
import { i18next } from '@/utils/i18n'

const Joi = JoiBase.extend(JoiDate)

export const assignProgram = Joi.object().keys({
  startDate: Joi.date()
    .format('DD/MM/YYYY')
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'startDate' }),
      'date.format': i18next.t('validation.format', { resource: 'startDate', format: 'DD/MM/YYYY' }),
    }),
})

export const rateProgram = Joi.object().keys({
  Q1: Joi.number()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'ratingProgramExercises' }),
    }),
  Q2: Joi.number()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'ratingPlatformExperience' }),
    }),
  Q3: Joi.string()
    .trim()
    .max(250)
    .empty('')
    .allow(null)
    .default(null)
    .messages({
      'string.length': i18next.t('validations.max', { resource: 'improvementFeedback', max: 250 }),
    }),
})
