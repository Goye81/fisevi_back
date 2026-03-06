import JoiBase from 'joi'
import JoiDate from '@joi/date'
import { i18next } from '@/utils/i18n'

const Joi = JoiBase.extend(JoiDate)

export const newPatientSomatometrySchema = Joi.object({
  date: Joi.date()
    .format('DD/MM/YYYY')
    .required({
      'any.required': i18next.t('validations.required', { resource: 'date' }),
      'date.format': i18next.t('validation.format', { resource: 'date', format: 'DD/MM/YYYY' }),
    }),
  age: Joi.number()
    .integer()
    .min(0)
    .required({
      'any.required': i18next.t('validations.required', { resource: 'age' }),
      'number.base': i18next.t('validation.number', { resource: 'age' }),
      'number.integer': i18next.t('validation.number', { resource: 'age' }),
      'number.min': i18next.t('validation.min', { resource: 'age', min: 0 }),
    }),
  height: Joi.number()
    .min(0)
    .required({
      'any.required': i18next.t('validations.required', { resource: 'height' }),
      'number.base': i18next.t('validation.number', { resource: 'height' }),
      'number.min': i18next.t('validation.min', { resource: 'height', min: 0 }),
    }),
  weight: Joi.number()
    .min(0)
    .precision(1)
    .required({
      'any.required': i18next.t('validations.required', { resource: 'weight' }),
      'number.base': i18next.t('validation.number', { resource: 'weight' }),
      'number.min': i18next.t('validation.min', { resource: 'weight', min: 0 }),
    }),
  body_fat: Joi.number()
    .min(0)
    .precision(1)
    .required({
      'any.required': i18next.t('validations.required', { resource: 'bmi' }),
      'number.base': i18next.t('validation.number', { resource: 'bmi' }),
      'number.min': i18next.t('validation.min', { resource: 'bmi', min: 0 }),
    }),
  vo2Max: Joi.number()
    .min(0)
    .precision(1)
    .required({
      'any.required': i18next.t('validations.required', { resource: 'vo2Max' }),
      'number.base': i18next.t('validation.number', { resource: 'vo2Max' }),
      'number.min': i18next.t('validation.min', { resource: 'vo2Max', min: 0 }),
    }),
  tanner: Joi.number().integer().min(0).max(5),
})
