import httpStatus from 'http-status'
import { Request, Response } from 'express'

import catchAsync from '@/utils/catchAsync'
import { exerciseService } from '@/modules/exercise/services'

import type { IUser } from '@/modules/user/types/user'

export const getExercise = catchAsync(async (req: Request, res: Response) => {
  const exerciseId = Number(req.params.id)
  const exercise = await exerciseService.getExercise(exerciseId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      exercise,
    },
  })
})

export const getExercises = catchAsync(async (req: Request, res: Response) => {
  const filter: string | null = (req.query.filter as string) || null
  const page: number = Number(req.query.page) || 0
  const limit: number = Number(req.query.limit) || 0
  const orderBy: string | null = (req.query.orderBy as string) || null
  const orderType: string | null = (req.query.orderType as string) || null
  const userExercises: boolean = req.query.mine === 'true' || false
  const user = req.user as IUser
  const [exercises, totalItems] = await exerciseService.getExercises(
    filter,
    page,
    limit,
    orderBy,
    orderType,
    user.id,
    userExercises
  )
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      exercises,
      totalItems,
    },
  })
})

export const createExercise = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const files = req.files
  const exercise = await exerciseService.createExercise(req.body, user.id, files)
  res.send({
    status: httpStatus.CREATED,
    error: false,
    data: {
      exercise,
    },
  })
})

export const updateExercise = catchAsync(async (req: Request, res: Response) => {
  const exerciseId = Number(req.params.id)
  const user = req.user as IUser
  const files = req.files
  const exercise = await exerciseService.updateExercise(exerciseId, req.body, user, files)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      exercise,
    },
  })
})

export const copyExercise = catchAsync(async (req: Request, res: Response) => {
  const exerciseId = Number(req.params.id)
  const user = req.user as IUser
  const exercise = await exerciseService.copyExercise(exerciseId, user)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      exercise,
    },
  })
})

export const deleteExercise = catchAsync(async (req: Request, res: Response) => {
  const exerciseId = Number(req.params.id)
  await exerciseService.deleteExercise(exerciseId)
  res.send({
    status: httpStatus.NO_CONTENTs,
    error: false,
    data: {},
  })
})
