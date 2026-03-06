import { Request, Response } from 'express'
import httpStatus from 'http-status'

import catchAsync from '@/utils/catchAsync'
import { patientChallengeService, patientProgramService } from '@/modules/user/services'
import { IUser } from '../types/user'

export const createPatientChallenge = catchAsync(async (req: Request, res: Response) => {
  const patient = req.user as IUser
  const levelId = Number(req.params.levelId)
  const userSession = await patientChallengeService.createPatientChallenge(patient.id, levelId, req.body)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      session: userSession,
    },
  })
})

export const ratePatientChallenge = catchAsync(async (req: Request, res: Response) => {
  const patient = req.user as IUser
  const sessionId = Number(req.params.sessionId)
  const [userSession, changeLevel, patientProgramId, pointsLastChallenge] =
    await patientChallengeService.ratePatientChallenge(patient.id, sessionId, req.body)
  const totalPoints = await patientProgramService.getTotalPointsByProgram(patientProgramId)

  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      session: userSession,
      rateInfo: {
        points: pointsLastChallenge,
        totalPoints,
        newLevelReached: changeLevel,
        medals: [
          // TODO: Add list of medals earned (table medal and sort by column order)
          // { name: 'Ecuador', description: 'Lorem ipsum ...', code: 'ecuador' },
          // { name: 'Experiencia bronce', description: 'Lorem ipsum ...', code: 'experience3' },
        ],
      },
    },
  })
})

export const getPatientChallenges = catchAsync(async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId)
  const patientPorgramId = Number(req.params.patientProgramId)
  const [sessions, totalDuration] = await patientChallengeService.getPatientChallengesByPatientProgram(
    patientId,
    patientPorgramId
  )
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      sessions,
      totalDuration,
    },
  })
})

export const getPatientChallenge = catchAsync(async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId)
  const sessionId = Number(req.params.sessionId)
  const userSession = await patientChallengeService.getPatientChallengeById(patientId, sessionId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      session: userSession,
    },
  })
})

export const getPatientSessions = catchAsync(async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId)
  const sessions = await patientChallengeService.getPatientSessions(req.query, patientId)

  res.send({
    status: httpStatus.OK,
    error: false,
    data: { sessions },
  })
})
