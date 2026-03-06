import httpStatus from 'http-status'

import { ApiError } from '@/utils/error'
import { userService } from '@/modules/user/services'
import { tokenService } from '.'
import { comparePassword, hashPassword } from '@/utils/bcrypt'
import { i18next } from '@/utils/i18n'

export const loginUserWithEmailAndPassword = async (email: string, password: string) => {
  const user = await userService.getUserByEmail(email)
  if (!user || !user.password || !(await comparePassword(password, user.password!))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.incorrect-mail-pass'))
  }
  await tokenService.deleteExpiredOrRevokedTokens(user.id)
  return await userService.getUserWithAdvicesFilesData(user.toJSON())
}

export const logout = async (refreshToken: string) => {
  const refreshTokenDoc = await tokenService.findOne({ where: { token: refreshToken, type: 'refresh', isRevoked: 0 } })
  if (!refreshTokenDoc) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.not-found'))
  }
  await tokenService.remove(refreshTokenDoc)
}

export const refreshAuth = async (refreshToken: string) => {
  try {
    const refreshTokenDoc = await tokenService.verifyToken(refreshToken, 'refresh')
    const user = await userService.getUserById(refreshTokenDoc.userId)
    if (!user) {
      throw new Error()
    }
    await tokenService.remove(refreshTokenDoc)
    await tokenService.deleteExpiredOrRevokedTokens(user.id)
    return await tokenService.generateAuthTokens(user.id)
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.authenticate'))
  }
}

export const resetPassword = async (resetPasswordToken: string, newPassword: string) => {
  const resetPasswordTokenDoc = await tokenService.verifyToken(resetPasswordToken, 'resetPassword')
  const user = await userService.getUserById(resetPasswordTokenDoc.userId)
  if (!user) {
    throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.user-not-found'))
  }
  await tokenService.remove(resetPasswordTokenDoc)
  await tokenService.removeMany({ userId: user.id, type: 'refresh' })
  await userService.changePassword(user.id, await hashPassword(newPassword))
}

export const verifyTokenByType = async (token: string, type: string) => {
  const tokenDoc = await tokenService.verifyToken(token, type)
  const user = await userService.getNewUserById(tokenDoc.userId)
  if (!user) {
    throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.user-not-found'))
  }
  return user.toJSON()
}

export const completeProfile = async (completeProfileToken: string) => {
  const completeProfileTokenDoc = await tokenService.verifyToken(completeProfileToken, 'completeProfile')
  const user = await userService.getNewUserById(completeProfileTokenDoc.userId)
  if (!user) {
    throw new ApiError(httpStatus.UNAUTHORIZED, i18next.t('errors.user-not-found'))
  }
  await tokenService.remove(completeProfileTokenDoc)
  await tokenService.removeMany({ userId: user.id, type: 'completeProfile' })
  return await userService.getUserWithAdvicesFilesData(user.toJSON())
}
