import httpStatus from 'http-status'
import { Request, Response } from 'express'

import catchAsync from '@/utils/catchAsync'
import { programService } from '@/modules/program/services'
import type { IUser } from '@/modules/user/types/user'

export const getProgram = catchAsync(async (req: Request, res: Response) => {
  const programId = Number(req.params.id)
  const program = await programService.getProgram(programId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      program,
    },
  })
})

export const getPrograms = catchAsync(async (req: Request, res: Response) => {
  const filter: string | null = (req.query.filter as string) || null
  const page: number = Number(req.query.page) || 1
  const limit: number = Number(req.query.limit) || 10
  const orderBy: string | null = (req.query.orderBy as string) || null
  const orderType: string | null = (req.query.orderType as string) || null
  const userPrograms: boolean = req.query.mine === 'true' || false
  const isReady: boolean = req.query.isReady === 'true' || false
  const user = req.user as IUser
  const [programs, totalItems] = await programService.getPrograms(
    filter,
    page,
    limit,
    orderBy,
    orderType,
    user.id,
    userPrograms,
    isReady
  )
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      programs,
      totalItems,
    },
  })
})

export const createProgram = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const files = req.files
  const program = await programService.createProgram(req.body, user.id, files)
  res.send({
    status: httpStatus.CREATED,
    error: false,
    data: {
      program,
    },
  })
})

export const updateProgram = catchAsync(async (req: Request, res: Response) => {
  const programId = Number(req.params.id)
  const user = req.user as IUser
  const files = req.files
  const program = await programService.updateProgram(programId, req.body, user, files)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      program,
    },
  })
})

export const deleteProgram = catchAsync(async (req: Request, res: Response) => {
  const programId = Number(req.params.id)
  const user = req.user as IUser
  await programService.deleteProgram(programId, user)
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: {},
  })
})

export const getProgramSessions = catchAsync(async (req: Request, res: Response) => {
  const programId = Number(req.params.id)
  const sessions = await programService.getProgramSessions(programId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      sessions,
    },
  })
})

export const copyProgram = catchAsync(async (req: Request, res: Response) => {
  const programId = Number(req.params.id)
  const user = req.user as IUser
  const program = await programService.copyProgram(programId, user)
  res.send({
    status: httpStatus.CREATED,
    error: false,
    data: {
      program,
    },
  })
})

export const setProdigyLevel = catchAsync(async (req: Request, res: Response) => {
  const programId = Number(req.params.id)
  const levelId = Number(req.body.levelId)
  const program = await programService.setProdigyLevel(programId, levelId > 0 ? levelId : null)
  res.send({
    status: httpStatus.CREATED,
    error: false,
    data: {
      success: !!program.id,
    },
  })
})
