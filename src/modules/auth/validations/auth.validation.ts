import Joi from 'joi'

import { i18next } from '@/utils/i18n'

export const login = Joi.object().keys({
  email: Joi.string()
    .trim()
    .email()
    .required()
    .max(100)
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'email' }),
      'string.email': i18next.t('validations.not-valid', { resource: 'email' }),
      'string.max': i18next.t('validations.max', { resource: 'email', max: 100 }),
    }),
  password: Joi.string()
    .trim()
    .min(8)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'password' }),
      'string.min': i18next.t('validations.min', { resource: 'password', min: 8 }),
    }),
})

export const logout = Joi.object().keys({
  refreshToken: Joi.string()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'refreshToken' }),
    }),
})

export const refreshTokens = Joi.object().keys({
  refreshToken: Joi.string()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'refreshToken' }),
    }),
})

export const forgotPassword = Joi.object().keys({
  email: Joi.string()
    .trim()
    .email()
    .required()
    .max(100)
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'email' }),
      'string.email': i18next.t('validations.not-valid', { resource: 'email' }),
      'string.max': i18next.t('validations.max', { resource: 'email', max: 100 }),
    }),
})

export const resetPassword = Joi.object().keys({
  token: Joi.string()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'token' }),
    }),
  password: Joi.string()
    .trim()
    .min(8)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'password' }),
      'string.min': i18next.t('validations.min', { resource: 'password', min: 8 }),
    }),
  confirmPassword: Joi.string()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'confirmPassword' }),
      'any.only': i18next.t('validations.only', { resource: 'confirmPassword', valid: 'password' }),
    }),
})

export const checkToken = Joi.object().keys({
  token: Joi.string()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'token' }),
    }),
})

export const completeProfile = Joi.object().keys({
  token: Joi.string()
    .trim()
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'token' }),
    }),
  password: Joi.string()
    .trim()
    .min(8)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'password' }),
      'string.min': i18next.t('validations.min', { resource: 'password', min: 8 }),
    }),
  avatarId: Joi.number()
    .min(1)
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'avatarId' }),
      'number.base': i18next.t('validation.number', { resource: 'avatarId' }),
      'number.min': i18next.t('validation.min', { resource: 'avatarId', min: 1 }),
    }),
  confirmPassword: Joi.string()
    .valid(Joi.ref('password'))
    .required()
    .messages({
      'any.required': i18next.t('validations.required', { resource: 'confirmPassword' }),
      'any.only': i18next.t('validations.only', { resource: 'confirmPassword', valid: 'password' }),
    }),
})
