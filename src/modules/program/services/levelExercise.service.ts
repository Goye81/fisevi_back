import httpStatus from 'http-status'

import { ApiError } from '@/utils/error'
import { LevelExercise } from '@/modules/program/entities/levelExercise.entity'
import { levelService, programService } from '.'
import { exerciseService } from '@/modules/exercise/services'
import { myDataSource } from '@/config/app-data-source'
import { i18next } from '@/utils/i18n'
import { ReorderExercise } from '../types/levelExercise'
import { In } from 'typeorm'
import { IUser } from '@/modules/user/types/user'
import { Level, Program } from '../entities'

export const assignExercise = async (levelId: number, exerciseId: number, professional: IUser) => {
  const level = await levelService.getLevelById(levelId)
  if (!level) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
  }

  if (professional.type !== 'adm' && (level.programId as Program).creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.level-not-allowed'))
  }

  const exercise = await exerciseService.getExerciseById(exerciseId)
  if (!exercise) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.exercise-not-found'))
  }
  const count = await myDataSource.getRepository(LevelExercise).count({ where: { levelId } })
  await levelService.levelReady(levelId, 1)

  const notReadyLevels = await levelService.getLevels({
    where: { programId: (level.programId as Program).id, isReady: 0 },
  })
  const program = await programService.changeProgramStatus(
    (level.programId as Program).id,
    professional.id,
    notReadyLevels.length > 0 ? 0 : 1
  )

  const savedExercise = await myDataSource.getRepository(LevelExercise).save({
    levelId,
    exerciseId,
    order: count + 1,
  })

  return [program.isReady, savedExercise]
}

export const reorderExercises = async (levelId: number, exercises: ReorderExercise[], professional: IUser) => {
  const exerciseOrders = exercises.map((exercise) => exercise.order)

  if (exerciseOrders.some((order, index) => exerciseOrders.indexOf(order) !== index)) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.level-exercise-order-invalid'))
  }

  const level = await levelService.getLevelById(levelId)
  if (!level) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
  }

  if (professional.type !== 'adm' && (level.programId as Program).creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.level-not-allowed'))
  }

  const levelExercises = await myDataSource.getRepository(LevelExercise).find({ where: { levelId } })
  const filter = exercises.filter((exercise) => exercise.order > levelExercises.length)

  if (filter.length > 0 || exercises.length !== levelExercises.length) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.level-exercise-order-invalid'))
  }

  const newLevelExercises = exercises.map((exercise) => {
    const levelExercise = levelExercises.find((levelExercise) => levelExercise.id === exercise.id)
    if (!levelExercise) {
      throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-exercise-not-found'))
    }
    return {
      ...levelExercise,
      order: exercise.order,
    }
  })
  await myDataSource.getRepository(LevelExercise).save(newLevelExercises)
  return await myDataSource
    .getRepository(LevelExercise)
    .find({ where: { levelId }, relations: ['exerciseId'], order: { order: 'ASC' } })
}

export const getExercisesByLevelId = async (levelId: number) => {
  const level = await levelService.getLevelById(levelId)
  if (!level) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
  }
  return await myDataSource
    .getRepository(LevelExercise)
    .find({ where: { levelId }, relations: ['exerciseId'], order: { order: 'ASC' } })
}

export const getExercisesByLevelIdList = async (levelIdList: number[]) => {
  return await myDataSource
    .getRepository(LevelExercise)
    .find({ where: { levelId: In(levelIdList) }, relations: ['exerciseId'], order: { order: 'ASC' } })
}

export const deleteLevelExercise = async (id: number, professional: IUser) => {
  const levelExercise = await myDataSource
    .getRepository(LevelExercise)
    .findOne({ where: { id }, relations: ['levelId', 'levelId.programId'] })
  if (!levelExercise) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-exercise-not-found'))
  }

  if (
    professional.type !== 'adm' &&
    ((levelExercise.levelId as Level).programId as Program).creationUser !== professional.id
  ) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.level-not-allowed'))
  }

  await myDataSource.getRepository(LevelExercise).remove(levelExercise)
  await myDataSource
    .createQueryBuilder()
    .update(LevelExercise)
    .set({ order: () => 'order - 1' })
    .where('order > :order', { order: levelExercise.order })
    .andWhere('level_id = :levelId', { levelId: (levelExercise.levelId as Level).id })
    .execute()

  const countExercises = await myDataSource
    .getRepository(LevelExercise)
    .count({ where: { levelId: (levelExercise.levelId as Level).id } })
  await levelService.levelReady((levelExercise.levelId as Level).id, countExercises > 0 ? 1 : 0)
  const countLevels = await levelService.getLevels({ where: { id: (levelExercise.levelId as Level).id, isReady: 0 } })
  const program = await programService.changeProgramStatus(
    ((levelExercise.levelId as Level).programId as Program).id,
    professional.id,
    countExercises === 0 || countLevels.length > 0 ? 0 : 1
  )
  const savedLevelExercise = await myDataSource
    .getRepository(LevelExercise)
    .find({ where: { levelId: (levelExercise.levelId as Level).id }, order: { order: 'ASC' } })
  return [program.isReady, savedLevelExercise]
}

export const deleteLevelExercises = async (levelId: number) => {
  const levelExercises = await myDataSource.getRepository(LevelExercise).find({ where: { levelId } })
  await myDataSource.getRepository(LevelExercise).remove(levelExercises)
}

export const isExerciseAssigned = async (exerciseId: number) => {
  const levelExercise = await myDataSource.getRepository(LevelExercise).findOne({ where: { exerciseId } })
  return !!levelExercise
}

export const copyLevelExercises = async (levelId: number, newLevelId: number) => {
  const levelExercises = await myDataSource.getRepository(LevelExercise).find({ where: { levelId } })
  const newLevelExercises = levelExercises.map((levelExercise) => {
    return {
      ...levelExercise,
      id: undefined,
      levelId: newLevelId,
    }
  })
  return await myDataSource.getRepository(LevelExercise).save(newLevelExercises)
}
