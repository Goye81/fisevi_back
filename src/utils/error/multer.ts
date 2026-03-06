import { Request, Response, NextFunction } from 'express'
import httpStatus from 'http-status'
import multer from 'multer'

import ApiError from './ApiError'
import { i18next } from '@/utils/i18n'

//TODO: add more multer errors codes

export default (err: Error, req: Request, res: Response, next: NextFunction): void => {
  let error = err
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      error = new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.file-too-large'))
    }
  }
  next(error)
}
