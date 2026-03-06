import Joi from 'joi'

import { i18next } from '@/utils/i18n'

export const createProgram = Joi.object().keys({
  isPublic: Joi.number()
    .integer()
    .min(0)
    .max(1)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'isPublic' }),
      'number.min': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
      'number.max': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
      'number.integer': i18next.t('validations.integer', { resource: 'isPublic' }),
    }),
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
  name: Joi.string()
    .trim()
    .max(100)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'name' }),
      'string.max': i18next.t('validations.max', { resource: 'name', max: 100 }),
    }),
  description: Joi.string()
    .trim()
    .max(255)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'description', max: 255 }),
    }),
  category: Joi.string()
    .trim()
    .max(30)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'category', max: 30 }),
    }),
})

export const updateProgram = Joi.object().keys({
  isPublic: Joi.number()
    .integer()
    .min(0)
    .max(1)
    .messages({
      'number.min': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
      'number.max': i18next.t('validations.interval', { resource: 'isPublic', min: 0, max: 1 }),
      'number.integer': i18next.t('validations.integer', { resource: 'isPublic' }),
    }),
  isActive: Joi.number()
    .integer()
    .min(0)
    .max(1)
    .messages({
      'number.min': i18next.t('validations.interval', { resource: 'isActive', min: 0, max: 1 }),
      'number.max': i18next.t('validations.interval', { resource: 'isActive', min: 0, max: 1 }),
      'number.integer': i18next.t('validations.integer', { resource: 'isActive' }),
    }),
  name: Joi.string()
    .trim()
    .max(100)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'name', max: 100 }),
    }),
  description: Joi.string()
    .trim()
    .max(255)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'description', max: 255 }),
    }),
  category: Joi.string()
    .trim()
    .max(30)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'category', max: 30 }),
    }),
  pdfId: Joi.number()
    .integer()
    .messages({
      'number.integer': i18next.t('validations.integer', { resource: 'fileId' }),
    }),
  thumbnailId: Joi.number()
    .integer()
    .messages({
      'number.integer': i18next.t('validations.integer', { resource: 'thumbnailId' }),
    }),
})
