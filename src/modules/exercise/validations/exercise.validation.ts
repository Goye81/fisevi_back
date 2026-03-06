import Joi from 'joi'

import { i18next } from '@/utils/i18n'

export const upsertExercise = Joi.object().keys({
  isActive: Joi.number()
    .integer()
    .min(0)
    .max(1)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'isActive' }),
      'number.min': i18next.t('validations.interval', { resource: 'isActive', min: 0, max: 1 }),
      'number.max': i18next.t('validations.interval', { resource: 'isActive', min: 0, max: 1 }),
      'number.integer': i18next.t('validations.integer', { resource: 'isActive' }),
    }),
  isReady: Joi.number()
    .min(0)
    .max(1)
    .default(1)
    .messages({
      'number.min': i18next.t('validations.interval', { resource: 'isReady', min: 0, max: 1 }),
      'number.max': i18next.t('validations.interval', { resource: 'isReady', min: 0, max: 1 }),
      'number.integer': i18next.t('validations.integer', { resource: 'isReady' }),
    }),
  isPublic: Joi.number()
    .min(0)
    .max(1)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'isPublic' }),
      'number.min': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
      'number.max': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
      'number.integer': i18next.t('validations.integer', { resource: 'isPublic' }),
    }),
  name: Joi.string()
    .trim()
    .max(50)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'name', max: 50 }),
    }),
  type: Joi.string()
    .valid('vid', 'you', 'pdf')
    .required()
    .messages({
      'any.only': i18next.t('validations.only', { resource: 'type', valid: '[vid, you, pdf]' }),
    }),
  points: Joi.number()
    .min(1)
    .max(100)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'points' }),
      'number.min': i18next.t('validations.interval', { resource: 'points', min: 1, max: 100 }),
      'number.max': i18next.t('validations.interval', { resource: 'points', min: 1, max: 100 }),
      'number.integer': i18next.t('validations.integer', { resource: 'points' }),
    }),
  youtubeId: Joi.string()
    .trim()
    .max(20)
    .default(null)
    .when('type', {
      is: 'you',
      then: Joi.required().messages({
        'any.required': i18next.t('validations.required', { resource: 'youtubeId' }),
      }),
    })
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'youtubeId', max: 20 }),
    }),
})

// export const updateExercise = Joi.object().keys({
//   isActive: Joi.number()
//     .integer()
//     .min(0)
//     .max(1)
//     .messages({
//       'number.min': i18next.t('validations.interval', { resource: 'isActive', min: 0, max: 1 }),
//       'number.max': i18next.t('validations.interval', { resource: 'isActive', min: 0, max: 1 }),
//       'number.integer': i18next.t('validations.integer', { resource: 'isActive' }),
//     }),
//   isReady: Joi.number()
//     .min(0)
//     .max(1)
//     .messages({
//       'number.min': i18next.t('validations.interval', { resource: 'isReady', min: 0, max: 1 }),
//       'number.max': i18next.t('validations.interval', { resource: 'isReady', min: 0, max: 1 }),
//       'number.integer': i18next.t('validations.integer', { resource: 'isReady' }),
//     }),
//   isPublic: Joi.number()
//     .min(0)
//     .max(1)
//     .messages({
//       'number.min': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
//       'number.max': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
//       'number.integer': i18next.t('validations.integer', { resource: 'isPublic' }),
//     }),
//   name: Joi.string()
//     .trim()
//     .max(50)
//     .messages({
//       'string.max': i18next.t('validations.max', { resource: 'name', max: 50 }),
//     }),
//   type: Joi.string()
//     .valid('vid', 'you', 'pdf')
//     .messages({
//       'any.only': i18next.t('validations.only', { resource: 'type', valid: '[vid, you, pdf]' }),
//     }),
//   pdfFile: Joi.number()
//     .integer()
//     .messages({
//       'number.integer': i18next.t('validations.integer', { resource: 'pdfFile' }),
//     }),
//   youtubeId: Joi.string()
//     .trim()
//     .max(20)
//     .messages({
//       'string.max': i18next.t('validations.max', { resource: 'youtubeId', max: 20 }),
//     }),
// })
