import { Request, Response, NextFunction } from 'express'
import httpStatus from 'http-status'

import ApiError from './ApiError'
import { i18next } from '@/utils/i18n'

const error404 = (req: Request, res: Response, next: NextFunction): void => {
  const err = new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.page-not-found'))
  next(err)
}

export default error404
