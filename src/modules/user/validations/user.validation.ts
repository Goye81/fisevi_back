import JoiBase from 'joi'
import JoiDate from '@joi/date'

import { i18next } from '@/utils/i18n'

const Joi = JoiBase.extend(JoiDate)

export const createPatient = Joi.object().keys({
  firstName: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'firstName' }),
      'string.max': i18next.t('validations.max', { resource: 'firstName', max: 50 }),
    }),
  lastName: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'lastName' }),
      'string.max': i18next.t('validations.max', { resource: 'lastName', max: 50 }),
    }),
  sex: Joi.string()
    .trim()
    .valid('male', 'female')
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'sex' }),
      'any.only': i18next.t('validations.only', { resource: 'sex', valid: ['male', 'female'] }),
    }),
  email: Joi.string()
    .trim()
    .email()
    .max(255)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'email' }),
      'string.email': i18next.t('validations.not-valid', { resource: 'email' }),
      'string.max': i18next.t('validations.max', { resource: 'email', max: 100 }),
    }),
  userId: Joi.string()
    .trim()
    .max(100)
    .empty('')
    .default(null)
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'ID' }),
      'string.email': i18next.t('validations.not-valid', { resource: 'ID' }),
      'string.max': i18next.t('validations.max', { resource: 'ID', max: 10 }),
    }),
  birthDate: Joi.date()
    .format('YYYY-MM-DD')
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'birthDate' }),
      'date.format': i18next.t('validation.format', { resource: 'birthDate', format: 'YYYY-MM-DD' }),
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
  motherNames: Joi.string()
    .trim()
    .max(100)
    .empty('')
    .default(null)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'tutorsNames', max: 100 }),
    }),
  motherPhone: Joi.string()
    .trim()
    .max(20)
    .empty('')
    .default(null)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'tutorsPhone', max: 20 }),
    }),
  motherEmail: Joi.string()
    .trim()
    .max(255)
    .email()
    .empty('')
    .default(null)
    .messages({
      'string.email': i18next.t('validations.not-valid', { resource: 'motherEmail' }),
      'string.max': i18next.t('validations.max', { resource: 'motherEmail', max: 255 }),
    }),
  fatherNames: Joi.string()
    .trim()
    .max(100)
    .empty('')
    .default(null)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'fatherNames', max: 100 }),
    }),
  fatherPhones: Joi.string()
    .trim()
    .max(20)
    .empty('')
    .default(null)
    .messages({
      'string.max': i18next.t('validations.max', { resource: 'fatherPhones', max: 20 }),
    }),
  fatherEmail: Joi.string()
    .trim()
    .max(255)
    .email()
    .empty('')
    .default(null)
    .messages({
      'string.email': i18next.t('validations.not-valid', { resource: 'fatherEmail' }),
      'string.max': i18next.t('validations.max', { resource: 'fatherEmail', max: 255 }),
    }),
  hospitalId: Joi.number()
    .integer()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'hospitalId' }),
      'number.integer': i18next.t('validations.integer', { resource: 'hospitalId' }),
    }),
})

export const createProfessional = Joi.object().keys({
  firstName: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'firstName' }),
      'string.max': i18next.t('validations.max', { resource: 'firstName', max: 50 }),
    }),
  lastName: Joi.string()
    .trim()
    .max(50)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'lastName' }),
      'string.max': i18next.t('validations.max', { resource: 'lastName', max: 50 }),
    }),
  type: Joi.string()
    .trim()
    .valid('pro', 'adm')
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'type' }),
      'any.only': i18next.t('validations.only', { resource: 'type', valid: ['pro', 'adm'] }),
    }),
  email: Joi.string()
    .trim()
    .email()
    .max(255)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'email' }),
      'string.email': i18next.t('validations.not-valid', { resource: 'email' }),
      'string.max': i18next.t('validations.max', { resource: 'email', max: 100 }),
    }),
  hospitalId: Joi.number()
    .integer()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'hospitalId' }),
      'number.integer': i18next.t('validations.integer', { resource: 'hospitalId' }),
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
})

export const updateProfile = Joi.object().keys({
  avatarId: Joi.number()
    .integer()
    .min(0)
    .max(50)
    .default(null)
    .messages({
      'number.min': i18next.t('validations.interval', { resource: 'avatarNumber', min: 0, max: 50 }),
      'number.max': i18next.t('validations.interval', { resource: 'avatarNumber', min: 0, max: 50 }),
      'number.integer': i18next.t('validations.integer', { resource: 'avatarNumber' }),
    }),
})

export const resetPassword = Joi.object().keys({
  password: Joi.string()
    .trim()
    .min(6)
    .max(50)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'password' }),
      'string.min': i18next.t('validations.min', { resource: 'password', min: 6 }),
      'string.max': i18next.t('validations.max', { resource: 'password', max: 50 }),
    }),
  confirmPassword: Joi.string()
    .trim()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'confirmPassword' }),
      'any.only': i18next.t('validations.only', { resource: 'confirmPassword', valid: ['password'] }),
    }),
})
