import httpStatus from 'http-status'
import { Request, Response } from 'express'

import catchAsync from '@/utils/catchAsync'
import { levelService } from '@/modules/program/services'
import { IUser } from '@/modules/user/types/user'

export const getLevels = catchAsync(async (req: Request, res: Response) => {
  const programId = Number(req.params.programId) || null
  const levels = await levelService.getLevelsByProgramId(programId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      levels,
    },
  })
})

export const createLevel = catchAsync(async (req: Request, res: Response) => {
  const professional = req.user as IUser
  const [program, level] = await levelService.createLevel(req.body, professional)
  res.send({
    status: httpStatus.CREATED,
    error: false,
    data: {
      level,
      isReady: program,
    },
  })
})

export const getLevelById = catchAsync(async (req: Request, res: Response) => {
  const levelId = Number(req.params.id)
  const level = await levelService.getLevelById(levelId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      level,
    },
  })
})

export const updateLevel = catchAsync(async (req: Request, res: Response) => {
  const levelId = Number(req.params.id)
  const user = req.user as IUser
  const level = await levelService.updateLevel(levelId, user, req.body)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      level,
    },
  })
})

export const updateLevelFile = catchAsync(async (req: Request, res: Response) => {
  const levelId = Number(req.params.id)
  const user = req.user as IUser
  const level = await levelService.updateLevelFile(levelId, user, req.file as Express.Multer.File)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      level,
    },
  })
})

export const deleteLevelFile = catchAsync(async (req: Request, res: Response) => {
  const levelId = Number(req.params.id)
  const user = req.user as IUser
  const level = await levelService.deleteLevelFile(levelId, user)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      level,
    },
  })
})

export const deleteLevel = catchAsync(async (req: Request, res: Response) => {
  const levelId = Number(req.params.id)
  const professional = req.user as IUser
  const program = await levelService.deleteLevel(levelId, professional)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      isReady: program,
    },
  })
})
