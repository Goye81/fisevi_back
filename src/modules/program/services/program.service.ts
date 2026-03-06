import { Like, Not, type FindOptionsWhere, FindOptionsOrder } from 'typeorm'
import httpStatus from 'http-status'

import { Program, PatientProgramPatientsView, SessionProgramView, Level } from '@/modules/program/entities'
import { myDataSource } from '@/config/app-data-source'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'

import type { IProgram, NewProgram } from '@/modules/program/types/program'
import { fileService } from '@/modules/general/services'
import type { IUser } from '@/modules/user/types/user'
import { levelService } from '.'
import { patientProgramService } from '@/modules/user/services'

export const getProgramById = async (id: number) => {
  return await myDataSource.getRepository(Program).findOneBy({ id })
}

export const getProgram = async (id: number) => {
  const program = await myDataSource.getRepository(Program).findOne({
    relations: ['creationUser', 'updateUser', 'pdfFile'],
    where: { id },
  })

  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  return program
}

export const getPrograms = async (
  filter: string | null,
  page: number,
  limit: number,
  orderBy: string | null,
  orderType: string | null,
  userId: number,
  userPrograms = false,
  isReady = false
) => {
  let query: FindOptionsWhere<PatientProgramPatientsView> | FindOptionsWhere<PatientProgramPatientsView>[] = {
    isPublic: 1,
    isActive: 1,
    creationUser: Not(userId),
  }

  if (userPrograms) {
    query = { creationUser: userId }
  }

  if (isReady) {
    query = { ...query, isReady: 1, isActive: 1 }
  }

  let order: FindOptionsOrder<PatientProgramPatientsView> = { creationTime: 'ASC' }
  if (orderBy && orderType) {
    order = { [orderBy]: orderType }
  }

  if (filter) {
    query = [
      {
        ...query,
        name: Like(`%${filter}%`),
      },
      {
        ...query,
        description: Like(`%${filter}%`),
      },
      {
        ...query,
        category: Like(`%${filter}%`),
      },
    ]
  }

  const [programs, totalCount] = await myDataSource.getRepository(PatientProgramPatientsView).findAndCount({
    order,
    skip: (page - 1) * limit,
    take: limit,
    where: query,
  })
  return [programs, totalCount]
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const createProgram = async (program: NewProgram, creatorId: number, files: any) => {
  if (files === undefined) throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.file-not-found'))

  let thumbnail = null
  let pdf = null

  if (files.thumbnail && files.thumbnail.length) {
    thumbnail = await fileService.createImage(files.thumbnail[0] as Express.Multer.File)
  }
  if (files.file && files.file.length > 0) {
    pdf = await fileService.createPDF(files.file[0] as Express.Multer.File)
  }

  return await myDataSource.getRepository(Program).save({
    ...program,
    thumbnailId: thumbnail?.id,
    pdfFile: pdf?.id,
    creationUser: creatorId,
    updateUser: creatorId,
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateProgram = async (id: number, body: IProgram, professional: IUser, files: any) => {
  const program = await getProgramById(id)
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  if (professional.type !== 'adm' && program.creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.program-not-allowed'))
  }

  let thumbnailId = program.thumbnailId as number
  if (files.thumbnail && files.thumbnail.length > 0) {
    if (thumbnailId) {
      await fileService.updateFile(thumbnailId, files.thumbnail[0] as Express.Multer.File)
    } else {
      const thumbnail = await fileService.createImage(files.thumbnail[0] as Express.Multer.File)
      thumbnailId = thumbnail.id
    }
  }
  let pdfId = program.pdfFile
  if (program.pdfFile && files.file === undefined && !body.pdfId) {
    /*TODO: Revisar logica de esto, se hace un save que podría ser innecesario
            Tal vez mirar el tema de los triggers en typeorm, podrían ser utiles
    */
    await myDataSource.getRepository(Program).save({ id, pdfFile: null })
    await fileService.removeFile(program.pdfFile as number)
    pdfId = null
  }
  if (files.file && files.file.length > 0) {
    const updatedPDF = await fileService.updateFile(program.pdfFile as number, files.file[0] as Express.Multer.File)
    pdfId = updatedPDF.id
  }

  const updatedProgram = await myDataSource.getRepository(Program).save({
    ...body,
    pdfFile: pdfId,
    thumbnailId,
    id,
    updateUser: professional.id,
  })
  return Object.assign(program, updatedProgram)
}

export const changeProgramStatus = async (id: number, userId: number, isReady: number) => {
  return await myDataSource.getRepository(Program).save({
    isReady,
    id,
    updateUser: userId,
  })
}

export const deleteProgram = async (id: number, professional: IUser) => {
  const program = await getProgramById(id)
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  if (professional.type !== 'adm' && program.creationUser !== professional.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.program-not-allowed'))
  }

  const assignedProgram = await patientProgramService.getAssignedProgramByProgramId(id)
  if (assignedProgram) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.program-assigned'))
  }

  await myDataSource.getRepository(Program).save({ thumbnailId: null, pdfFile: null, id })

  if (program.thumbnailId) {
    await fileService.removeFile(program.thumbnailId as number)
  }

  if (program.pdfFile) {
    await fileService.removeFile(program.pdfFile as number)
  }

  await levelService.deleteLevelsByProgramId(id)

  return await myDataSource.getRepository(Program).remove(program)
}

export const copyProgram = async (id: number, creator: IUser) => {
  const program = await getProgramById(id)
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  let thumbnailId = null
  if (program.thumbnailId) {
    thumbnailId = (await fileService.copyFile(program.thumbnailId as number)).id
  }
  let pdfId = null
  if (program.pdfFile) {
    pdfId = (await fileService.copyFile(program.pdfFile as number)).id
  }

  const newProgram: Program = await myDataSource.getRepository(Program).save({
    ...program,
    name: program.name.length < 40 ? program.name + ` - ${i18next.t('resources.copy')}` : program.name,
    id: undefined,
    pdfFile: pdfId,
    thumbnailId,
    creationUser: creator.id,
    updateUser: creator.id,
    isActive: 1,
    isPublic: 0,
    creationTime: new Date(),
    updateTime: new Date(),
    medalProdigyLevel: null,
  })

  const levels = await levelService.copyLevels(id, newProgram.id, program.medalProdigyLevel)
  const prodigy = (levels || []).find((level) => level.isProdigy)
  if (prodigy) {
    await myDataSource.getRepository(Program).save({
      ...newProgram,
      medalProdigyLevel: prodigy.id,
    })
  }

  return newProgram
}

export const getProgramSessions = async (id: number) => {
  return await myDataSource
    .getRepository(SessionProgramView)
    .createQueryBuilder('ps')
    .select([
      'ps.email',
      'ps.lastName',
      'ps.firstName',
      'ps.date',
      'ps.duration',
      'ps.level',
      'ps.effortLvlBefore',
      'ps.effortLvlAfter',
      'ps.bestExercise',
      'ps.worstExercise',
      'ps.aerobicExercise',
    ])
    .where('ps.id = :id', { id })
    .getMany()
}

export const resetProdigyLevel = async (level: Level) => {
  const program = await getProgramById((level.programId as Program).id)
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }

  if (program.hasMedalProdigy) {
    const currentProdigyLevel = await myDataSource
      .getRepository(Level)
      .findOne({ where: { id: program.medalProdigyLevel as number } })

    if (!currentProdigyLevel || level.order <= currentProdigyLevel.order) {
      await myDataSource.getRepository(Program).save({ ...program, medalProdigyLevel: null })
    }
  }
}

export const setProdigyLevel = async (programId: number, levelId: number | null) => {
  const program = await getProgramById(programId)
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }
  if (levelId) {
    const level = await myDataSource.getRepository(Level).findOne({ where: { programId, id: levelId } })
    if (!level) {
      throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.level-not-found'))
    }
  }

  return await myDataSource.getRepository(Program).save({
    ...program,
    medalProdigyLevel: levelId,
  })
}

export const updateMedalInfo = async (programId: number) => {
  const program = await getProgramById(programId)
  if (!program) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.program-not-found'))
  }
  const levels = await myDataSource.getRepository(Level).find({ where: { programId } })
  if (!levels.length) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.levels-not-found'))
  }

  let hasZeroWeeks = false
  let hasZeroIntensity = false

  levels.forEach((level) => {
    if (level.weeks < 1) hasZeroWeeks = true
    else {
      const result = level.weeks / level.minChallenges
      if (!isFinite(result) || Math.round(result) < 1) hasZeroIntensity = true
    }
  })

  await myDataSource.getRepository(Program).save({
    ...program,
    hasMedalDedication: hasZeroWeeks ? 0 : 1,
    hasMedalIntensity: hasZeroWeeks || hasZeroIntensity ? 0 : 1,
  })
}
