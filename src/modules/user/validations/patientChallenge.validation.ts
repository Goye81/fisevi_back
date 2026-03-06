import JoiBase from 'joi'
import JoiDate from '@joi/date'

import { i18next } from '@/utils/i18n'

const Joi = JoiBase.extend(JoiDate)

export const createUserSession = Joi.object().keys({
  patientProgramId: Joi.number()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'patientProgramId' }),
    }),
  startedAt: Joi.date()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'startTime' }),
    }),
  finishedAt: Joi.date()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'endTime' }),
    }),
})

export const createRating = Joi.object().keys({
  S1: Joi.number()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'effortLevelBefore' }),
    }),
  S2: Joi.number()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'effortLevelAfter' }),
    }),
  Q1: Joi.string()
    .trim()
    .max(100)
    .empty('')
    .allow(null)
    .default(null)
    .messages({
      'string.length': i18next.t('validations.max', { resource: 'bestExerciseName', max: 100 }),
    }),
  Q2: Joi.string()
    .trim()
    .max(100)
    .empty('')
    .allow(null)
    .default(null)
    .messages({
      'string.length': i18next.t('validations.max', { resource: 'worstExerciseName', max: 100 }),
    }),
  Q3: Joi.string()
    .trim()
    .max(100)
    .empty('')
    .allow(null)
    .default(null)
    .messages({
      'string.length': i18next.t('validations.max', { resource: 'aerobicExerciseName', max: 100 }),
    }),
})
