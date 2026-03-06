import httpStatus from 'http-status'
import { Request, Response } from 'express'

import catchAsync from '@/utils/catchAsync'
import { leverExerciseService } from '@/modules/program/services'
import { IUser } from '@/modules/user/types/user'

export const assignExercise = catchAsync(async (req: Request, res: Response) => {
  const levelId = Number(req.params.levelId)
  const exerciseId = Number(req.params.exerciseId)
  const professional = req.user as IUser
  const [program, levelExercise] = await leverExerciseService.assignExercise(levelId, exerciseId, professional)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      levelExercise,
      isReady: program,
    },
  })
})

export const reorderExercises = catchAsync(async (req: Request, res: Response) => {
  const levelId = Number(req.params.levelId)
  const exercises = req.body.exercises
  const user = req.user as IUser
  const levelExercises = await leverExerciseService.reorderExercises(levelId, exercises, user)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      levelExercises,
    },
  })
})

export const deleteLevelExercise = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.id)
  const professional = req.user as IUser
  const [program, levelExercises] = await leverExerciseService.deleteLevelExercise(id, professional)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      levelExercises,
      isReady: program,
    },
  })
})
