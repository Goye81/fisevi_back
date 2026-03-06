import httpStatus from 'http-status'
import type { FindManyOptions } from 'typeorm'

import { Level, Program } from '@/modules/program/entities'
import { myDataSource } from '@/config/app-data-source'
import { programService, leverExerciseService } from '.'
import { patientProgramService } from '@/modules/user/services'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import { fileService } from '@/modules/general/services'

import type { NewLevel, ILevel } from '@/modules/program/types/level'
import { File } from '@/modules/general/entities'
import { IUser } from '@/modules/user/types/user'
import { Exercise } from '@/modules/exercise/entities'

export const getLevelById = async (id: number) => {
  return await myDataSource.getRepository(Level).findOne({ where: { id }, relations: ['programId'] })
}

export const getLevels = async (filter: FindManyOptions<Level>) => {
  return await myDataSource.getRepository(Level).find({ ...filter, relations: ['fileId'] })
}

export const getLevelsByProgramId = async (programId: number | null) => {
  let filter: FindManyOptions<Level> = {}
  if (programId) {
    filter = { where: { programId }, order: { order: 'ASC' } }
  }
  const levels = await getLevels(filter)
  const levelsId = levels.map((level) => level.id)

  const levelExercises = await leverExerciseService.getExercisesByLevelIdList(levelsId)

  return levels.map((level) => {
    return {
      ...level,
      fileId: level.fileId ? (level.fileId as File).id : null,
      fileName: level.fileId ? (level.fileId as File).fileName : null,
      exercises: levelExercises
        .filter((levelExercise) => levelExercise.levelId === level.id)
        .map((levelExercise) => {
          return { ...(levelExercise.exerciseId as Exercise), id: levelExercise.id, exerciseId: levelExercise.id }
        }),
    }
  })
}

export const updateLevel = async (id: number, professional: IUser, body: ILevel) => {
  const level = await getLevelById(id)
  if (!level) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
  }

  if (professional.type !== 'adm' && (level.programId as Program).creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.level-not-allowed'))
  }

  const updatedLevel = await myDataSource.getRepository(Level).save({
    ...body,
    id,
  })

  await programService.updateMedalInfo((level.programId as Program).id)
  return Object.assign(level, updatedLevel)
}

export const createLevel = async (level: NewLevel, professional: IUser) => {
  const program = await programService.getProgramById(level.programId)
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  if (professional.type !== 'adm' && program.creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.program-not-allowed'))
  }

  const count = await myDataSource.getRepository(Level).count({ where: { programId: level.programId } })

  const updatedProgram = await programService.changeProgramStatus(level.programId as number, professional.id, 0)

  const updatedLevel = await myDataSource.getRepository(Level).save({
    ...level,
    order: count + 1,
  })

  await programService.updateMedalInfo(level.programId)

  return [updatedProgram.isReady, updatedLevel]
}

export const updateLevelFile = async (id: number, professional: IUser, file: Express.Multer.File) => {
  const level = await getLevelById(id)
  if (!level) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
  }

  if (professional.type !== 'adm' && (level.programId as Program).creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.level-not-allowed'))
  }

  if (!file || file === undefined) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.file-not-found'))
  }

  let pdfId = level.fileId
  if (file && file.mimetype === 'application/pdf') {
    const updatedPDF = await fileService.updateFile(level.fileId as number, file)
    pdfId = updatedPDF.id
  }

  return await myDataSource.getRepository(Level).save({
    ...level,
    fileId: pdfId,
  })
}

export const deleteLevelFile = async (id: number, professional: IUser) => {
  const level = await getLevelById(id)
  if (!level) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
  }

  if (professional.type !== 'adm' && (level.programId as Program).creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.level-not-allowed'))
  }

  if (!level.fileId) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.file-not-found'))
  }

  const updatedLevel = await myDataSource.getRepository(Level).save({
    ...level,
    fileId: null,
  })

  await fileService.removeFile(level.fileId as number)

  return updatedLevel
}

export const levelReady = async (id: number, isReady: number) => {
  return await myDataSource.getRepository(Level).update({ id }, { isReady })
}

export const deleteLevel = async (id: number, professional: IUser) => {
  const level = await getLevelById(id)
  if (!level) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
  }

  if (professional.type !== 'adm' && (level.programId as Program).creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.level-not-allowed'))
  }

  const programId = (level.programId as Program).id

  const assignedProgram = await patientProgramService.getAssignedProgramByProgramId(programId)
  if (assignedProgram) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.level-assigned'))
  }

  if (level.fileId) {
    await fileService.removeFile(level.fileId as number)
  }

  await leverExerciseService.deleteLevelExercises(id)

  await programService.resetProdigyLevel(level)

  await myDataSource.getRepository(Level).remove(level)

  await myDataSource
    .createQueryBuilder()
    .update(Level)
    .set({ order: () => 'order - 1' })
    .where('order > :order', { order: level.order })
    .andWhere('program_id = :programId', { programId })
    .execute()

  const levels = await myDataSource.getRepository(Level).find({
    where: { programId },
  })

  const isLevelNotReady = levels.find((level) => level.isReady === 0)

  const program = await programService.changeProgramStatus(
    programId,
    professional.id,
    levels.length === 0 || isLevelNotReady ? 0 : 1
  )

  return program.isReady
}

export const copyLevels = async (programId: number, newProgramId: number, medalProdigyLevel: number | null) => {
  const levels = await getLevelsByProgramId(programId)
  if (levels.length === 0) {
    return
  }

  return await Promise.all(
    levels.map(async (level) => {
      let thumbnailId = null
      if (level.fileId) {
        thumbnailId = (await fileService.copyFile(level.fileId as number)).id
      }

      const newLevel: Level = await myDataSource.getRepository(Level).save({
        ...level,
        id: undefined,
        fileId: thumbnailId,
        programId: newProgramId,
      })

      await leverExerciseService.copyLevelExercises(level.id, newLevel.id)

      return { ...newLevel, isProdigy: !!(medalProdigyLevel && level.id === medalProdigyLevel) }
    })
  )
}

export const deleteLevelsByProgramId = async (programId: number) => {
  const levels = await getLevelsByProgramId(programId)
  if (levels.length === 0) {
    return
  }

  return await Promise.all(
    levels.map(async (level) => {
      await myDataSource.getRepository(Level).save({
        ...level,
        fileId: null,
      })
      if (level.fileId) {
        await fileService.removeFile(level.fileId as number)
      }

      await leverExerciseService.deleteLevelExercises(level.id)

      return await myDataSource.getRepository(Level).remove(level)
    })
  )
}
