import httpStatus from 'http-status'
import passport from 'passport'
import { Request, Response, NextFunction } from 'express'
import { ExtractJwt, Strategy as JwtStrategy } from 'passport-jwt'

import config from '@/config/config'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import { userService } from '@/modules/user/services'
import { IUser } from '@/modules/user/types/user'

export const jwtStrategy = new JwtStrategy(
  {
    secretOrKey: config.jwt.secret,
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  },
  async (payload, done) => {
    try {
      if (payload.type !== 'access') {
        throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('middleware.incorrect-token'))
      }

      const user = await userService.getUserById(payload.sub)
      if (!user || !user.isActive) {
        return done(null, false)
      }

      done(null, user)
    } catch (error) {
      done(error, false)
    }
  }
)

/* eslint-disable @typescript-eslint/no-explicit-any */
const verifyCallback =
  (req: Request, resolve: any, reject: any, requiredRoles: string[]) => async (err: Error, user: IUser, info: any) => {
    if (err) {
      return reject(err)
    }

    if (info || !user) {
      return reject(new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.authenticate')))
    }

    if (requiredRoles.length) {
      if (!requiredRoles.includes(user.type)) {
        return reject(new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.forbidden')))
      }
    }

    req.user = user
    resolve()
  }

export const auth =
  (...requiredRoles: string[]) =>
  async (req: Request, res: Response, next: NextFunction) =>
    new Promise<void>((resolve, reject) => {
      passport.authenticate('jwt', { session: false }, verifyCallback(req, resolve, reject, requiredRoles))(
        req,
        res,
        next
      )
    })
      .then(() => next())
      .catch((err) => next(err))
