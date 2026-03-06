import { type FindOptionsWhere, Like, Not, FindOptionsOrder, FindManyOptions } from 'typeorm'
import httpStatus from 'http-status'

import { Exercise, ExercisePatientsView } from '@/modules/exercise/entities'
import { myDataSource } from '@/config/app-data-source'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import { fileService } from '@/modules/general/services'
import { leverExerciseService } from '@/modules/program/services'

import type { NewExercise, IExercise } from '@/modules/exercise/types/exercise'
import { IUser } from '@/modules/user/types/user'
import { File } from '@/modules/general/entities'

export const getExerciseById = async (id: number) => {
  return await myDataSource.getRepository(Exercise).findOneBy({ id })
}

export const getExercise = async (id: number) => {
  const exercise = await myDataSource.getRepository(Exercise).findOne({
    relations: ['creationUser', 'updateUser', 'pdfFile'],
    where: { id },
  })

  if (!exercise) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.exercise-not-found'))
  }

  return exercise
}

export const getExercises = async (
  name: string | null,
  page: number,
  limit: number,
  orderBy: string | null,
  orderType: string | null,
  userId: number,
  userExercises = false
) => {
  let query: FindOptionsWhere<ExercisePatientsView> | FindOptionsWhere<ExercisePatientsView>[] = {
    isPublic: 1,
    creationUser: Not(userId),
  }

  let order: FindOptionsOrder<ExercisePatientsView> = { creationTime: 'ASC' }
  if (orderBy && orderType) {
    order = { [orderBy]: orderType }
  }

  if (userExercises) {
    query = { creationUser: userId }
  }

  if (name) {
    query = [
      {
        ...query,
        name: Like(`%${name}%`),
      },
    ]
  }

  const options: FindManyOptions<ExercisePatientsView> = {
    order,
    where: query,
  }

  if (limit > 0 && page > 0) {
    options.skip = (page - 1) * limit
    options.take = limit
  }

  const [exercises, totalCount] = await myDataSource.getRepository(ExercisePatientsView).findAndCount(options)
  return [exercises, totalCount]
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createExercise = async (exercise: NewExercise, creatorId: number, files: any) => {
  if (files === undefined) throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.file-not-found'))

  let thumbnail = null
  let pdf = null

  if (files.thumbnail && files.thumbnail.length) {
    thumbnail = await fileService.createImage(files.thumbnail[0] as Express.Multer.File)
  }
  if (exercise.type === 'pdf' && files.file.length > 0) {
    pdf = await fileService.createPDF(files.file[0] as Express.Multer.File)
  }

  return await myDataSource.getRepository(Exercise).save({
    ...exercise,
    pdfFile: pdf?.id,
    thumbnailId: thumbnail?.id,
    creationUser: creatorId,
    updateUser: creatorId,
  })
}

export const copyExercise = async (id: number, creator: IUser) => {
  const exercise = await getExerciseById(id)
  if (!exercise) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.exercise-not-found'))
  }
  let thumbnailId = null
  if (exercise.thumbnailId) {
    thumbnailId = ((await fileService.copyFile(exercise.thumbnailId)) as File).id
  }
  let pdfId = null
  if (exercise.pdfFile) {
    pdfId = ((await fileService.copyFile(exercise.pdfFile as number)) as File).id
  }

  return await myDataSource.getRepository(Exercise).save({
    ...exercise,
    name: exercise.name.length < 40 ? exercise.name + ` - ${i18next.t('resources.copy')}` : exercise.name,
    id: undefined,
    pdfFile: pdfId,
    thumbnailId,
    creationUser: creator.id,
    updateUser: creator.id,
    isActive: 1,
    isPublic: 0,
    creationTime: new Date(),
    updateTime: new Date(),
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateExercise = async (id: number, body: IExercise, user: IUser, files: any) => {
  //TODO Añadir condiciones para saber si el ejercicio se ha asignado para saber si se podría editar
  const exercise = await getExerciseById(id)
  if (!exercise) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.exercise-not-found'))
  }

  if (user.type !== 'adm' && exercise.creationUser !== user.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.forbidden'))
  }

  let thumbnailId = exercise.thumbnailId
  if (files.thumbnail && files.thumbnail.length > 0) {
    if (exercise.thumbnailId) {
      await fileService.updateFile(exercise.thumbnailId, files.thumbnail[0] as Express.Multer.File)
    } else {
      const thumbnail = await fileService.createImage(files.thumbnail[0] as Express.Multer.File)
      thumbnailId = thumbnail.id
    }
  }
  let pdfId = exercise.pdfFile
  if (files.file && body.type === 'pdf' && files.file.length > 0) {
    const updatedPDF = await fileService.updateFile(exercise.pdfFile as number, files.file[0] as Express.Multer.File)
    pdfId = updatedPDF.id
  }
  if (exercise.type === 'pdf' && body.type !== 'pdf') {
    /*TODO: Revisar logica de esto, se hace un save que podría ser innecesario
            Tal vez mirar el tema de los triggers en typeorm, podrían ser utiles 
    */
    await myDataSource.getRepository(Exercise).save({ id, pdfFile: null })
    await fileService.removeFile(exercise.pdfFile! as number)
    pdfId = null
  }

  const updatedExercise = await myDataSource.getRepository(Exercise).save({
    ...body,
    pdfFile: pdfId,
    thumbnailId,
    id,
    updateUser: user.id,
  })

  return Object.assign(exercise, updatedExercise)
}

export const deleteExercise = async (id: number) => {
  const exercise = await getExerciseById(id)
  if (!exercise) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.exercise-not-found'))
  }

  const isExerciseAssigned = await leverExerciseService.isExerciseAssigned(id)
  if (isExerciseAssigned) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.exercise-assigned'))
  }

  await myDataSource.getRepository(Exercise).save({ thumbnailId: null, pdfFile: null, id })

  if (exercise.thumbnailId) {
    await fileService.removeFile(exercise.thumbnailId)
  }

  if (exercise.pdfFile) {
    await fileService.removeFile(exercise.pdfFile as number)
  }

  return await myDataSource.getRepository(Exercise).remove(exercise)
}
