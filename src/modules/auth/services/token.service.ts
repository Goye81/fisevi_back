import jwt, { JwtPayload, VerifyErrors } from 'jsonwebtoken'
import { getUnixTime, add, format } from 'date-fns'
import httpStatus from 'http-status'
import { type FindOneOptions, type FindOptionsWhere } from 'typeorm'

import { myDataSource } from '@/config/app-data-source'
import config from '@/config/config'
import { Token } from '../entities/token.entity'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import { userService } from '@/modules/user/services'
import { sendResetPasswordEmail } from '@/utils/email'
import { IUser } from '@/modules/user/types/user'

//TODO: Create interfaces for tokens and return them

export const findOne = async (query: FindOneOptions<Token>) => {
  return await myDataSource.getRepository(Token).findOne(query)
}

export const remove = async (token: Token) => {
  return await myDataSource.getRepository(Token).remove(token)
}

export const removeMany = async (query: FindOptionsWhere<Token>) => {
  return await myDataSource.getRepository(Token).delete(query)
}

export const deleteExpiredOrRevokedTokens = async (userId: number) => {
  return await myDataSource
    .getRepository(Token)
    .createQueryBuilder()
    .delete()
    .where(`user_id = ${userId}`)
    .andWhere(`(valid_until < '${format(new Date(), 'yyyy-MM-dd HH:mm:ss')}' OR is_revoked = 1)`)
    .execute()
}

export const generateToken = (
  userId: number,
  expires: Date,
  type: string,
  secret: string = config.jwt.secret
): string => {
  const payload = {
    sub: userId,
    iat: getUnixTime(Date.now()),
    exp: getUnixTime(expires),
    type,
  }
  return jwt.sign(payload, secret)
}

export const saveToken = async (token: string, userId: number, expires: Date, type: string) => {
  return await myDataSource.getRepository(Token).insert({
    token,
    userId,
    validUntil: expires,
    type,
  })
}

export const verifyToken = async (token: string, type: string) => {
  let payload = null
  jwt.verify(token, config.jwt.secret, (err: VerifyErrors | null, decoded: unknown) => {
    if (err || !decoded || (decoded as JwtPayload).type !== type) {
      if (err && err.name === 'TokenExpiredError') {
        throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.token-expired'))
      }
      throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.token-not-found'))
    }
    payload = decoded as JwtPayload
  })

  const tokenDoc = await myDataSource.getRepository(Token).findOne({
    where: {
      token,
      type,
      userId: Number(payload!.sub),
      isRevoked: 0,
    },
  })
  if (!tokenDoc) {
    throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.token-not-found'))
  }
  if (tokenDoc.validUntil < new Date()) {
    throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.token-expired'))
  }
  return tokenDoc
}

export const generateAuthTokens = async (userId: number) => {
  const accessTokenExpires = add(Date.now(), { minutes: config.jwt.accessExpirationMinutes })
  const accessToken = generateToken(userId, accessTokenExpires, 'access')

  const refreshTokenExpires = add(Date.now(), { days: config.jwt.refreshExpirationDays })
  const refreshToken = generateToken(userId, refreshTokenExpires, 'refresh')

  await saveToken(refreshToken, userId, refreshTokenExpires, 'refresh')

  return {
    access: {
      token: accessToken,
      expires: accessTokenExpires,
    },
    refresh: {
      token: refreshToken,
      expires: refreshTokenExpires,
    },
  }
}

export const generateResetPasswordToken = async (email: string) => {
  const user: IUser | null = await userService.getUserByEmail(email)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.not-found'))
  }
  const expires = add(Date.now(), { hours: config.jwt.resetPasswordExpirationHours })
  const resetPasswordToken = generateToken(user.id, expires, 'resetPassword')
  await saveToken(resetPasswordToken, user.id, expires, 'resetPassword')
  await sendResetPasswordEmail(user, resetPasswordToken)
  return resetPasswordToken
}

export const generateCompleteProfileToken = async (userId: number) => {
  const tokenExpires = add(Date.now(), { hours: config.jwt.verifyEmailExpirationHours })
  const completeToken = generateToken(userId, tokenExpires, 'completeProfile')

  await saveToken(completeToken, userId, tokenExpires, 'completeProfile')

  return completeToken
}
