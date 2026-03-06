import { Response, Request, NextFunction } from 'express'
import httpStatus from 'http-status'

import config from '@/config/config'
import ApiError from './ApiError'
import { i18next } from '@/utils/i18n'

export const errorConverter = (err: Error, req: Request, res: Response, next: NextFunction): void => {
  let error = err
  if (!(error instanceof ApiError)) {
    const message: string = error.message || i18next.t('errors.internal-error')
    error = new ApiError(httpStatus.INTERNAL_SERVER_ERROR, message, false, err.stack)
  }
  next(error)
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (err: ApiError, req: Request, res: Response, next: NextFunction): void => {
  let { statusCode, message } = err
  if (config.env === 'production' && !err.isOperational) {
    statusCode = httpStatus.INTERNAL_SERVER_ERROR
    message = i18next.t('errors.internal-error')
  }

  res.locals['errorMessage'] = err.message
  res.locals['statusCode'] = statusCode

  const response = {
    status: statusCode,
    error: true,
    data: {
      message,
      ...(config.env === 'development' && { stack: err.stack }),
    },
  }

  if (config.env === 'development') {
    console.error(err)
  }

  res.status(statusCode).send(response)
}
