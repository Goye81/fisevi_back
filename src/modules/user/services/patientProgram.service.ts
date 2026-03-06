import httpStatus from 'http-status'
import { In, Not } from 'typeorm'
import { format } from 'date-fns'

import { myDataSource } from '@/config/app-data-source'
import { Level, Program } from '@/modules/program/entities'
import { User, PatientProgram, PatientLevel } from '@/modules/user/entities'
import { ApiError } from '@/utils/error'
import { patientLevelService, patientChallengeService, patientProgramRatingService, patientProgramService } from '.'
import { i18next } from '@/utils/i18n'
import { levelService } from '@/modules/program/services'

export const assignProgram = async (programId: number, userId: number, professionalId: number, startDate: Date) => {
  const program = await myDataSource.getRepository(Program).findOne({ where: { id: programId } })
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  if (program.isPublic !== 1 && program.creationUser !== professionalId) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  if (program.isActive !== 1) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-active'))
  }

  const user = await myDataSource.getRepository(User).findOne({ where: { id: userId, type: 'pat' } })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  if (program.isReady !== 1) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-ready'))
  }

  const patientProgram = new PatientProgram()
  patientProgram.programId = program.id
  patientProgram.patientId = user.id
  patientProgram.startAt = startDate
  patientProgram.professionalId = professionalId

  const savedPatientProgram = await myDataSource.getRepository(PatientProgram).save(patientProgram)
  const savedPatientLevels = await patientLevelService.createPatientLevel(savedPatientProgram, user)

  return { patientProgram: savedPatientProgram, patientLevels: savedPatientLevels }
}

export const getAssignedPrograms = async (patientId: number) => {
  const user = await myDataSource.getRepository(User).findOne({ where: { id: patientId, type: 'pat' } })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }
  const assignedPrograms = await myDataSource.getRepository(PatientProgram).find({
    relations: ['programId', 'professionalId'],
    where: { patientId: user.id, status: Not(4) },
    order: { id: 'DESC' },
  })
  return await patientLevelService.getPatientLevelsByPatientProgram(assignedPrograms)
}

export const getAssignedProgramsPatientView = async (patientId: number, loadExtraInfo: boolean) => {
  const user = await myDataSource.getRepository(User).findOne({ where: { id: patientId, type: 'pat' } })
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }
  const assignedPrograms = await myDataSource.getRepository(PatientProgram).find({
    relations: ['programId', 'professionalId'],
    where: { patientId: user.id, status: Not(4) },
  })

  const programLevels = await patientLevelService.getPatientLevelsByPatientProgram(assignedPrograms)

  return Promise.all(
    programLevels.map(async (programLevel) => {
      const program = programLevel.programId as Program
      let totalPoints = 0
      if (loadExtraInfo) {
        // TODO: Add list of medals available by patient program
        // { name: 'Ecuador', description: 'Lorem ipsum ...', code: 'ecuador', totalReceived: (0 ... N medals earned) },
        totalPoints = await patientProgramService.getTotalPointsByProgram(programLevel.id)
      }
      return {
        id: programLevel.id,
        description: program.description,
        finishAt: programLevel.finishAt,
        level: {
          current: programLevel.currentLevel,
          total: programLevel.patientLevels.length,
        },
        name: program.name,
        startAt: programLevel.startAt,
        status: programLevel.status,
        thumbnailId: program.thumbnailId,
        fileId: program.pdfFile,
        totalPoints,
        medals: [],
      }
    })
  )
}

export const getAssignedProgram = async (patientProgramId: number, userId: number) => {
  const assignedProgram = await myDataSource.getRepository(PatientProgram).findOne({
    relations: ['programId'],
    where: { id: patientProgramId, patientId: userId },
  })
  if (!assignedProgram) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-program-not-found'))
  }

  const levels = await patientLevelService.getPatientLevelsAndExercisesByPatientProgram(patientProgramId)
  const program = assignedProgram.programId as Program
  const isRated = await patientProgramRatingService.isProgramRated(patientProgramId)

  const totalPoints = await getTotalPointsByProgram(assignedProgram.id)
  const programData = {
    id: assignedProgram.id,
    name: program.name,
    description: program.description,
    thumbnailId: program.thumbnailId,
    fileId: program.pdfFile,
    status: assignedProgram.status,
    startAt: assignedProgram.startAt,
    finishAt: assignedProgram.finishAt,
    current: assignedProgram.currentLevel,
    totalPoints,
    isRated,
  }

  return [programData, levels]
}

export const getAssignedProgramProgress = async (patientProgramId: number) => {
  const assignedProgram = await myDataSource.getRepository(PatientProgram).findOne({
    where: { id: patientProgramId },
  })

  if (!assignedProgram) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-program-not-found'))
  }

  const levels = await levelService.getLevelsByProgramId(assignedProgram.programId as number)
  const ratedChallenges = await patientChallengeService.getRatedPatientChallengesByPatientProgram(assignedProgram.id)

  const progress = levels.map((level) => {
    const ratedChallenge = ratedChallenges.filter(
      (ratedChallenge) => (ratedChallenge.patientLevelId as PatientLevel).levelId === level.id
    )
    return {
      level,
      progress:
        ratedChallenge.length >= level.minChallenges ? 100 : (ratedChallenge.length / level.minChallenges) * 100,
    }
  })
  return progress
}

export const updateCurrentLevel = async (patientProgramId: number, newLevel: number | null) => {
  const updateQuery = { currentLevel: newLevel } as { currentLevel: number | null; status: number }

  if (newLevel === null) {
    updateQuery['status'] = 1
  }

  await myDataSource.getRepository(PatientProgram).update({ id: patientProgramId }, updateQuery)
}

export const getAssignedProgramByProgramId = async (programId: number) => {
  return await myDataSource.getRepository(PatientProgram).findOne({ where: { programId } })
}

export const disablePatientProgram = async (patientProgramId: number) => {
  const patientProgram = await myDataSource.getRepository(PatientProgram).findOne({
    where: { id: patientProgramId },
  })
  if (!patientProgram) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-program-not-found'))
  }

  patientProgram.status = 4
  const [userSessions] = await patientChallengeService.getPatientChallengesByPatientProgram(
    patientProgram.patientId,
    patientProgram.id
  )
  if (userSessions.length > 0) {
    patientProgram.status = 3
  }
  await myDataSource
    .getRepository(PatientProgram)
    .save({ ...patientProgram, finishAt: format(Date.now(), 'yyyy-MM-dd') })
}

export const getLevelProgressByProgram = async (programId: number) => {
  const program = await myDataSource.getRepository(PatientProgram).findOne({ where: { id: programId } })
  if (!program) throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-program-not-found'))

  const evalInPrevCurrentLevel = `IF(l.order < ${program.currentLevel}, 100, ((COUNT(pc.id) * 100) / l.min_challenges))`

  return await myDataSource
    .createQueryBuilder(PatientLevel, 'pl')
    .select('l.order', 'order')
    .addSelect(`IF(l.order > ${program.currentLevel}, 0, ${evalInPrevCurrentLevel})`, 'progress')
    .leftJoin('Level', 'l', 'pl.level_id = l.id')
    .leftJoin(
      'patient_challenge',
      'pc',
      'pc.patient_level_id = pl.id AND pc.effort_level_after IS NOT NULL AND pc.effort_level_before IS NOT NULL'
    )
    .where('pl.patient_program_id = :id', { id: programId })
    .groupBy('l.order')
    .getRawMany()
}

export const getTotalPointsByProgram = async (patientProgramId: number = 0) => {
  const query = await myDataSource
    .createQueryBuilder(PatientLevel, 'pl')
    .select('SUM(IFNULL(pc.points, 0))', 'points')
    .innerJoin('PatientChallenge', 'pc', 'pl.id = pc.patientLevelId AND pl.patientProgramId = :patientProgramId', {
      patientProgramId,
    })
    .getRawOne()
  return query?.points || 0
}

export const updatePatientProgramByCronTask = async () => {
  const patientPrograms = await myDataSource
    .createQueryBuilder(PatientProgram, 'pp')
    .where('pp.status = 0')
    .andWhere((qb) => {
      const subQuery = qb
        .subQuery()
        .select('COUNT(l.id)')
        .from(Level, 'l')
        .where('l.program_id = pp.program_id')
        .getQuery()
      return `(${subQuery}) <= pp.currentLevel`
    })
    .andWhere((qb) => {
      const subQuery = qb
        .subQuery()
        .select('pl.id')
        .from(PatientLevel, 'pl')
        .where('pl.patient_program_id = pp.id')
        .andWhere('pl.order = pp.current_level')
        .andWhere('pl.end_date < :now', { now: format(new Date(), 'yyyy-MM-dd') })
        .andWhere((countQb) => {
          const countSubQuery = countQb
            .subQuery()
            .select('COUNT(pc.id)')
            .from('patient_challenge', 'pc')
            .where('pc.patient_level_id = pl.id')
            .andWhere('pc.effort_level_after IS NOT NULL')
            .andWhere('pc.effort_level_before IS NOT NULL')
            .getQuery()
          return `(${countSubQuery}) >= (SELECT l.min_challenges FROM level l WHERE l.id = pl.level_id)`
        })
        .getQuery()
      return `EXISTS ${subQuery}`
    })
    .getMany()
  if (patientPrograms.length === 0) return
  await myDataSource
    .getRepository(PatientProgram)
    .save(patientPrograms.map((pp) => ({ ...pp, status: 1, currentLevel: null })))
  await myDataSource
    .getRepository(PatientLevel)
    .update({ patientProgramId: In(patientPrograms.map((pp) => pp.id)) }, { isRated: 1 })
}
