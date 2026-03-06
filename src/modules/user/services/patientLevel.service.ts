import httpStatus from 'http-status'
import { add } from 'date-fns'

import { myDataSource } from '@/config/app-data-source'
import { Level, LevelExercise } from '@/modules/program/entities'
import { User, PatientLevel, PatientProgram, PatientChallenge } from '@/modules/user/entities'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import { Exercise } from '@/modules/exercise/entities'
import { File } from '@/modules/general/entities'
import { patientChallengeService, patientProgramService } from '.'

export const createPatientLevel = async (patientProgram: PatientProgram, patient: User) => {
  const patientLevelList = []
  const levels = await myDataSource
    .getRepository(Level)
    .find({ where: { programId: patientProgram.programId as number } })
  if (!levels) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.levels-not-found'))
  }

  let startDate = patientProgram.startAt
  for (const level of levels) {
    const endDate = add(startDate, { weeks: level.weeks })
    const patientLevel = new PatientLevel()
    patientLevel.levelId = level.id
    patientLevel.patientProgramId = patientProgram.id
    patientLevel.patientId = patient.id
    patientLevel.order = level.order
    patientLevel.startDate = startDate
    patientLevel.endDate = endDate
    startDate = endDate
    patientLevelList.push(patientLevel)
  }

  return await myDataSource.getRepository(PatientLevel).save(patientLevelList)
}

export const getPatientLevelsByPatientProgram = async (patientProgramList: PatientProgram[]) => {
  const whereClause = patientProgramList.map((patientProgram) => {
    return {
      patientProgramId: patientProgram.id,
    }
  })
  const patientLevels = await myDataSource.getRepository(PatientLevel).find({
    where: whereClause,
  })

  return patientProgramList.map((patientProgram) => {
    return {
      ...patientProgram,
      patientLevels: patientLevels.filter((patientLevel) => patientLevel.patientProgramId === patientProgram.id),
    }
  })
}

export const getPatientLevelsAndExercisesByPatientProgram = async (patientProgramId: number) => {
  const result = [] as unknown as {
    id: number
    order: number
    fileId: number | null | File
    finishedAt: Date | null
    exercises: unknown[]
    isRated: boolean
    sessionId: number | null
    weeks: number
  }[]
  const subQb = myDataSource
    .getRepository(PatientLevel)
    .createQueryBuilder('patient_level')
    .select('patient_level.levelId')
    .where('patient_level.patientProgramId = :patientProgramId', { patientProgramId })

  const exercises = await myDataSource
    .getRepository(LevelExercise)
    .createQueryBuilder('level_exercise')
    .leftJoinAndSelect('level_exercise.levelId', 'level')
    .leftJoinAndSelect('level_exercise.exerciseId', 'exercise')
    .leftJoinAndSelect('exercise.pdfFile', 'pdfFile')
    .where('level_exercise.levelId IN (' + subQb.getQuery() + ')')
    .orderBy('level_exercise.order', 'ASC')
    .setParameters(subQb.getParameters())
    .getMany()

  const patientChallenges = await myDataSource
    .getRepository(PatientChallenge)
    .createQueryBuilder('patient_challenge')
    .leftJoinAndSelect('patient_challenge.patientLevelId', 'patient_level')
    .where('patient_level.patientProgramId = :patientProgramId', { patientProgramId })
    .getMany()

  if (exercises) {
    for (const exercise of exercises) {
      let level = result.find((level) => level.id === (exercise.levelId as Level).id)
      if (!level) {
        const ratedPatientChallenge = patientChallenges.find(
          (challenge) =>
            (challenge.patientLevelId as PatientLevel).levelId === (exercise.levelId as Level).id &&
            (challenge.patientLevelId as PatientLevel).isRated === 1
        )
        const finishedSession = patientChallenges.find(
          (challenge) =>
            (challenge.patientLevelId as PatientLevel).levelId === (exercise.levelId as Level).id &&
            challenge.finishedAt
        )
        result.push({
          id: (exercise.levelId as Level).id,
          order: (exercise.levelId as Level).order,
          fileId: (exercise.levelId as Level).fileId,
          finishedAt: finishedSession ? finishedSession.finishedAt : null,
          isRated: ratedPatientChallenge ? true : false,
          sessionId: finishedSession ? (finishedSession as PatientChallenge).id : null,
          weeks: (exercise.levelId as Level).weeks,
          exercises: [],
        })
        level = result[result.length - 1]
      }
      const exerciseResult = {
        id: (exercise.exerciseId as Exercise).id,
        name: (exercise.exerciseId as Exercise).name,
        thumbnailId: (exercise.exerciseId as Exercise).thumbnailId,
        type: (exercise.exerciseId as Exercise).type,
      } as unknown as {
        id: number
        name: string
        thumbnailId: number
        type: string
        videoId?: string
        pdfFile: object
      }
      if (exerciseResult.type === 'you') {
        exerciseResult['videoId'] = (exercise.exerciseId as Exercise).youtubeId
      }
      if (exerciseResult.type === 'pdf' && (exercise.exerciseId as Exercise).pdfFile) {
        exerciseResult['pdfFile'] = {
          id: ((exercise.exerciseId as Exercise).pdfFile! as File).id,
          fileName: ((exercise.exerciseId as Exercise).pdfFile! as File).fileName,
        }
      }
      level.exercises.push(exerciseResult)
    }
  }
  return result.sort((a, b) => a.order - b.order)
}

export const updateCurrentLevel = async (patientLevelId: number) => {
  const patientLevel = await myDataSource.getRepository(PatientLevel).findOne({
    relations: ['levelId'],
    where: { id: patientLevelId },
  })
  if (!patientLevel) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-level-not-found'))
  }

  const ratedChallenges = await patientChallengeService.getRatedPatientChallengesByPatientProgram(
    patientLevel.patientProgramId as number,
    patientLevelId
  )

  if (ratedChallenges.length >= (patientLevel.levelId as Level).minChallenges && patientLevel.endDate <= new Date()) {
    await myDataSource.getRepository(PatientLevel).update({ id: patientLevelId }, { isRated: 1 })
    const nextLevel = await myDataSource.getRepository(PatientLevel).findOne({
      where: { patientProgramId: patientLevel.patientProgramId, order: (patientLevel.order as number) + 1 },
    })
    if (nextLevel) {
      await patientProgramService.updateCurrentLevel(patientLevel.patientProgramId as number, nextLevel.order)
      return true
    }

    await patientProgramService.updateCurrentLevel(patientLevel.patientProgramId as number, null)
  }
  return false
}
