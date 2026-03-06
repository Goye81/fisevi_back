import { Request, Response, NextFunction } from 'express'
import Joi, { Schema } from 'joi'
import httpStatus from 'http-status'

import { ApiError } from '@/utils/error'

const validate =
  (schema: Schema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const { value, error } = Joi.compile(schema)
      .prefs({ errors: { label: 'key' } })
      .validate(req.body)

    if (error) {
      const errorMessage = error.details.map((details) => details.message).join(', ')
      return next(new ApiError(httpStatus.BAD_REQUEST, errorMessage))
    }

    Object.assign(req.body, value)
    return next()
  }
export default validate
