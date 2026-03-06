import type { Request, Response } from 'express'
import httpStatus from 'http-status'

import catchAsync from '@/utils/catchAsync'
import { patientProgramRatingService, patientProgramService } from '@/modules/user/services'
import type { IUser } from '@/modules/user/types/user'

export const assignProgram = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const patientId = Number(req.params.patientId)
  const programId = Number(req.params.programId)
  const patient = await patientProgramService.assignProgram(programId, patientId, user.id, req.body.startDate)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user: patient,
    },
  })
})

export const getAssignedPrograms = catchAsync(async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId)
  const programs = await patientProgramService.getAssignedPrograms(patientId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      programs,
    },
  })
})

export const getAssignedProgramsByPatient = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const loadExtraInfo = Number(req.query.extra) || 0
  const programs = await patientProgramService.getAssignedProgramsPatientView(user.id, loadExtraInfo === 1)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      programs,
    },
  })
})

export const getAssignedProgram = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const patientProgramId = Number(req.params.patientProgramId)
  const [program, levels] = await patientProgramService.getAssignedProgram(patientProgramId, user.id)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      program,
      levels,
    },
  })
})

export const getAssignedProgramProgress = catchAsync(async (req: Request, res: Response) => {
  const patientProgramId = Number(req.params.patientProgramId)
  const progress = await patientProgramService.getLevelProgressByProgram(patientProgramId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      progress: progress.map((level) => ({
        order: level.order,
        progress: Math.min(Math.ceil(level.progress), 100),
      })),
    },
  })
})

export const disablePatientProgram = catchAsync(async (req: Request, res: Response) => {
  const patientProgramId = Number(req.params.patientProgramId)
  await patientProgramService.disablePatientProgram(patientProgramId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {},
  })
})

export const savePatientProgramRating = catchAsync(async (req: Request, res: Response) => {
  const patientProgramId = Number(req.params.patientProgramId)
  const ratingProgramExercises = Number(req.body.Q1)
  const ratingPlatformExperience = Number(req.body.Q2)
  const improvementFeedback = req.body.Q3

  const ratingId = await patientProgramRatingService.saveProgramRating(
    patientProgramId,
    ratingProgramExercises,
    ratingPlatformExperience,
    improvementFeedback
  )

  const totalPoints = await patientProgramService.getTotalPointsByProgram(patientProgramId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      ratingId,
      totalPoints,
    },
  })
})
