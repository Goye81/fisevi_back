import httpStatus from 'http-status'
import { Request, Response } from 'express'

import catchAsync from '@/utils/catchAsync'
import { tokenService } from '@/modules/auth/services'
import * as authService from '../services/auth.service'
import { userService } from '@/modules/user/services'
import { IUser } from '@/modules/user/types/user'

export const login = catchAsync(async (req: Request, res: Response) => {
  const { email, password } = req.body
  const user = await authService.loginUserWithEmailAndPassword(email, password)
  const tokens = await tokenService.generateAuthTokens(user.id)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user,
      tokens,
    },
  })
})

export const logout = catchAsync(async (req: Request, res: Response) => {
  await authService.logout(req.body.refreshToken)
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: null,
  })
})

export const refreshTokens = catchAsync(async (req: Request, res: Response) => {
  const tokens = await authService.refreshAuth(req.body.refreshToken)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      tokens,
    },
  })
})

export const resetPassword = catchAsync(async (req: Request, res: Response) => {
  await authService.resetPassword(req.body.token, req.body.password)
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: null,
  })
})

export const forgotPassword = catchAsync(async (req: Request, res: Response) => {
  await tokenService.generateResetPasswordToken(req.body.email)
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: null,
  })
})

export const checkResetPasswordToken = catchAsync(async (req: Request, res: Response) => {
  await authService.verifyTokenByType(req.body.token, 'resetPassword')
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: null,
  })
})

export const checkCompleteProfileToken = catchAsync(async (req: Request, res: Response) => {
  const user = await authService.verifyTokenByType(req.body.token, 'completeProfile')
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user,
    },
  })
})

export const completeProfile = catchAsync(async (req: Request, res: Response) => {
  const token = req.body.token
  const user = await authService.completeProfile(token)
  await userService.validateUser(user.id, req.body.password, req.body.avatarId)
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: null,
  })
})

export const getProfile = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user,
    },
  })
})
