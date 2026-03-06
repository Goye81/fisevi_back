import httpStatus from 'http-status'
import { format, intervalToDuration } from 'date-fns'
import { Not, IsNull } from 'typeorm'

import { myDataSource } from '@/config/app-data-source'
import { User, PatientChallenge, PatientLevel, PatientSessionView, PatientProgram } from '@/modules/user/entities'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import type { NewPatientSession, NewSessionBody, PatientChallengeBody } from '@/modules/user/types/userSession'
import { patientLevelService, userService } from '.'
import { transformDuration } from '@/utils/datetime'
import { sendProgramStartedEmail } from '@/utils/email'
import { Program } from '@/modules/program/entities'

export const createPatientChallenge = async (patientId: number, levelId: number, body: NewPatientSession) => {
  const user = await myDataSource.getRepository(User).findOne({ where: { id: patientId } })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  const patientLevel = await myDataSource
    .createQueryBuilder(PatientLevel, 'pl')
    .where('pl.levelId = :levelId', { levelId })
    .andWhere('pl.patientProgramId = :patientProgramId', { patientProgramId: body.patientProgramId })
    .getOne()

  if (!patientLevel) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-program-not-found'))
  }

  const session = body as NewSessionBody

  return await myDataSource.getRepository(PatientChallenge).save({
    ...session,
    patientId: user.id,
    patientLevelId: patientLevel.id,
    duration: session.finishedAt.getTime() - session.startedAt.getTime(),
    yearWeek: parseInt(format(session.startedAt, 'yyyyww')),
    dayOfWeek: parseInt(format(session.startedAt, 'i')),
  })
}

export const ratePatientChallenge = async (patientId: number, sessionId: number, rating: PatientChallengeBody) => {
  const user = await myDataSource.getRepository(User).findOne({ where: { id: patientId } })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  const session = await myDataSource.getRepository(PatientChallenge).findOne({
    where: { id: sessionId, patientId: user.id },
    relations: ['patientLevelId', 'patientLevelId.patientProgramId', 'patientLevelId.patientProgramId.programId'],
  })

  if (!session) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-session-not-found'))
  }

  const patientLevel = session.patientLevelId as PatientLevel
  const patientProgram = patientLevel.patientProgramId as PatientProgram
  if (patientProgram.currentLevel === 1) {
    const ratedSession = await myDataSource.getRepository(PatientChallenge).findOne({
      where: { patientLevelId: patientLevel.id, effortLvlBefore: Not(IsNull()), effortLvlAfter: Not(IsNull()) },
    })
    if (!ratedSession) {
      const professional = await userService.getUserById(patientProgram.professionalId as number)
      if (!professional) {
        throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
      }
      sendProgramStartedEmail(user, professional, (patientProgram.programId as Program).name, patientProgram.startAt)
    }
  }

  const points = await calculatePointsInCurrentLevel(patientLevel.id)

  const savedRating = await myDataSource.getRepository(PatientChallenge).save({
    ...session,
    points,
    effortLvlBefore: rating.S1,
    effortLvlAfter: rating.S2,
    bestExercise: rating.Q1,
    worstExercise: rating.Q2,
    aerobicExercise: rating.Q3,
  })

  const patientLevelId = (session.patientLevelId as PatientLevel).id
  const changeLevel = await patientLevelService.updateCurrentLevel(patientLevelId)

  return [savedRating, changeLevel, patientProgram.id, points]
}

export const calculatePointsInCurrentLevel = async (patientLevelId: number = 0) => {
  const query = await myDataSource
    .createQueryBuilder(PatientLevel, 'pl')
    .select('SUM(e.points)', 'points')
    .innerJoin('LevelExercise', 'le', 'pl.id = :patientLevelId AND le.levelId = pl.levelId', { patientLevelId })
    .innerJoin('Exercise', 'e', 'e.id = le.exerciseId')
    .getRawOne()

  return query?.points || 0
}

export const getPatientChallengesByPatientProgram = async (patientId: number, patientProgramId: number) => {
  const user = await myDataSource.getRepository(User).findOne({ where: { id: patientId } })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  const result = await myDataSource
    .createQueryBuilder(PatientChallenge, 'pc')
    .leftJoinAndSelect('pc.patientLevelId', 'pl', 'pl.id = pc.patientLevelId')
    .where('pc.patientId = :patientId', { patientId: user.id })
    .andWhere('pl.patientProgramId = :patientProgramId', { patientProgramId })
    .orderBy('pc.start_time', 'DESC')
    .addOrderBy('pl.order', 'DESC')
    .getMany()

  let totalDuration = 0
  const transformedResult = result.map((session) => {
    totalDuration += session.duration
    const { seconds, minutes, hours } = intervalToDuration({ start: 0, end: session.duration })
    const durationInSeconds = (seconds || 0) + (minutes || 0) * 60 + (hours || 0) * 3600
    return {
      id: session.id,
      date: format(session.startedAt, 'yyyy/MM/dd HH:mm'),
      duration: transformDuration(durationInSeconds * 1000),
      durationInSeconds,
      level: (session.patientLevelId as PatientLevel).order,
      before: session.effortLvlBefore,
      after: session.effortLvlAfter,
      bestExercise: session.bestExercise,
      worstExercise: session.worstExercise,
      aerobicExercise: session.aerobicExercise,
    }
  })
  return [transformedResult, transformDuration(totalDuration)]
}

export const getPatientChallengeById = async (patientId: number, sessionId: number) => {
  const user = await myDataSource.getRepository(User).findOne({ where: { id: patientId } })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  return await myDataSource
    .createQueryBuilder(PatientChallenge, 'pc')
    .leftJoinAndSelect('pc.patientLevelId', 'pl', 'pl.id = pc.patientLevelId')
    .where('pc.patientId = :patientId', { patientId: user.id })
    .andWhere('pc.id = :sessionId', { sessionId })
    .getOne()
}

export const getRatedPatientChallengesByPatientProgram = async (
  patientProgramId: number,
  patientLevelId: number | null = null
) => {
  const query = myDataSource
    .createQueryBuilder(PatientChallenge, 'pc')
    .leftJoinAndSelect('pc.patientLevelId', 'pl', 'pl.id = pc.patientLevelId')
    .where('pl.patientProgramId = :patientProgramId', { patientProgramId })

  if (patientLevelId) {
    query.andWhere('pc.patientLevelId = :patientLevelId', { patientLevelId })
  }

  query.andWhere('pc.effortLvlAfter IS NOT NULL').andWhere('pc.effortLvlBefore IS NOT NULL').orderBy('pl.order', 'DESC')

  return await query.getMany()
}

export const getPatientSessions = async (params: object, patientId: number) => {
  const { from, to } = { from: '2023-01-01 00:00:01', to: '9999-12-31 23:59:59', ...params }

  const query = myDataSource
    .getRepository(PatientSessionView)
    .createQueryBuilder('patients_sessions')
    .where('patients_sessions.patientId = :patientId', { patientId })
    .andWhere('patients_sessions.date >= :from AND patients_sessions.date <= :to', {
      from: format(new Date(from), 'yyyy-MM-dd HH:MM:SS'),
      to: format(new Date(to), 'yyyy-MM-dd HH:MM:SS'),
    })

  return (await query.getMany()).map((session) => ({ date: session.date, total: session.total }))
}
