import httpStatus from 'http-status'
import { Brackets, FindOptionsWhere, In } from 'typeorm'

import { myDataSource } from '@/config/app-data-source'
import { User, PatientProgramInProgressView, PatientProgramAssignedView } from '@/modules/user/entities'

import type { IUser, NewPatient, NewProfessional, UpdateProfile } from '@/modules/user/types/user'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import { sendRegistrationEmail } from '@/utils/email'
import { tokenService } from '@/modules/auth/services'
import { hospitalService } from '@/modules/hospital/services'
import { Hospital } from '@/modules/hospital/entities'
import { hashPassword } from '@/utils/bcrypt'
import { fileService } from '@/modules/general/services'
import { UpdateAdvices } from '@/modules/user/types/user'
import { getFile } from '@/modules/general/services/file.service'

export const getAll = async () => {
  return await myDataSource.getRepository(User).find()
}

export const getUserById = async (id: number) => {
  return await myDataSource.getRepository(User).findOneBy({ id, isActive: 1 })
}

export const getNewUserById = async (id: number) => {
  return await myDataSource.getRepository(User).findOneBy({ id })
}

export const getUserByEmail = async (email: string) => {
  const user = await myDataSource.getRepository(User).findOne({ where: { email, isActive: 1 } })
  return user
}

export const changePassword = async (id: number, password: string) => {
  const user = await getUserById(id)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }
  const updatedUser = await myDataSource.getRepository(User).save({
    ...user,
    password,
  })
  Object.assign(user, updatedUser)
  return user.toJSON()
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const getUserWithAdvicesFilesData = async (user: any) => {
  let activityFileName = ''
  let nutritionFileName = ''
  if (user.activityFile) {
    try {
      const file = await getFile(user.activityFile)
      if (file) activityFileName = file.fileName
    } catch (e) {}
  }
  if (user.nutritionFile) {
    try {
      const file = await getFile(user.nutritionFile)
      if (file) nutritionFileName = file.fileName
    } catch (e) {}
  }

  return {
    ...user,
    activityFileName,
    nutritionFileName,
  }
}

export const getPatient = async (id: number) => {
  const user = await myDataSource.getRepository(User).findOne({
    relations: ['hospitalId', 'creationUser', 'updateUser'],
    where: { id, type: 'pat' },
  })

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  return await getUserWithAdvicesFilesData(user)
}

export const getPatients = async (filter: string | null, page: number, limit: number, programId: number) => {
  const query = programId
    ? myDataSource.getRepository(PatientProgramAssignedView).createQueryBuilder('patients_programs')
    : myDataSource.getRepository(PatientProgramInProgressView).createQueryBuilder('patients_programs')

  if (programId > 0) {
    query.where('patients_programs.programId = :programId', { programId })
  } else if (filter) {
    query.where(
      new Brackets((qb) => {
        qb.where('patients_programs.first_name LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('patients_programs.last_name LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('patients_programs.email LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('patients_programs.hospital_name LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('patients_programs.hospital_province LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('patients_programs.user_id = :filter', { filter: `${filter}` })
      })
    )
  }

  const [patients, totalCount] = await query
    .orderBy('patients_programs.last_name', 'ASC')
    .skip((page - 1) * limit)
    .take(limit)
    .getManyAndCount()

  return [patients, totalCount]
}

export const getProfessional = async (id: number) => {
  const user = await myDataSource.getRepository(User).findOne({
    relations: ['hospitalId', 'creationUser', 'updateUser'],
    where: { id, type: In(['pro', 'adm']) },
  })

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  return user
}

export const createPatient = async (patient: NewPatient, creator: IUser) => {
  const invalidEmail = await User.isEmailUsed(patient.email)
  if (invalidEmail) {
    throw new ApiError(httpStatus.CONFLICT, i18next.t('errors.invalid-email'))
  }
  const hospital = await hospitalService.getHospitalById(patient.hospitalId)
  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
  }

  if (creator.type === 'pro' && creator.hospitalId !== hospital.id) {
    throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.hospital-not-same'))
  }

  const user = new User()
  const insertedUser = await myDataSource
    .getRepository(User)
    .save({ ...patient, creationUser: creator.id, updateUser: creator.id })
  Object.assign(user, {
    ...insertedUser,
    hospitalId: hospital,
    creationUser: creator,
    updateUser: creator,
  })

  try {
    const completeToken = await tokenService.generateCompleteProfileToken(user.id)
    await sendRegistrationEmail(user, completeToken)
  } catch (error) {
    await removeUser(user.id)
    throw error
  }

  return user.toJSON()
}

export const updatePatient = async (id: number, body: User, user: IUser) => {
  const patient = await getPatient(id)
  if (!patient) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  const invalidEmail = await User.isEmailUsed(body.email)
  if (invalidEmail && patient.email !== body.email) {
    throw new ApiError(httpStatus.CONFLICT, i18next.t('errors.invalid-email'))
  }

  let hospital: Hospital | null = patient.hospitalId as Hospital
  if (body.hospitalId) {
    hospital = await hospitalService.getHospitalById(body.hospitalId as number)
    if (!hospital) {
      throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
    }

    if (user.type === 'pro' && user.hospitalId !== hospital.id) {
      throw new ApiError(httpStatus.FORBIDDEN, i18next.t('errors.hospital-not-same'))
    }
  }

  const updatedPatient = await myDataSource.getRepository(User).save({
    ...body,
    id,
    updateTime: new Date(),
    updateUser: user.id,
  })
  return Object.assign(patient, {
    ...body,
    updateTime: updatedPatient.updateTime,
    updateUser: user,
    hospitalId: hospital,
  })
}

export const createProfessional = async (professional: NewProfessional, creator: IUser) => {
  const invalidEmail = await User.isEmailUsed(professional.email)
  if (invalidEmail) {
    throw new ApiError(httpStatus.CONFLICT, i18next.t('errors.invalid-email'))
  }
  const hospital = await hospitalService.getHospitalById(professional.hospitalId)
  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
  }
  const user = new User()
  const insertedUser = await myDataSource
    .getRepository(User)
    .save({ ...professional, creationUser: creator.id, updateUser: creator.id })
  Object.assign(user, {
    ...insertedUser,
    hospitalId: hospital,
    creationUser: creator,
    updateUser: creator,
  })

  try {
    const completeToken = await tokenService.generateCompleteProfileToken(user.id)
    await sendRegistrationEmail(user, completeToken)
  } catch (error) {
    await removeUser(user.id)
    throw error
  }

  return user.toJSON()
}

export const getProfessionals = async (filter: string | null, page: number, limit: number) => {
  const query = myDataSource
    .getRepository(User)
    .createQueryBuilder('user')
    .leftJoinAndSelect('user.creationUser', 'creationUser')
    .leftJoinAndSelect('user.updateUser', 'updateUser')
    .leftJoinAndSelect('user.hospitalId', 'hospital')
    .where('user.type IN (:...type)', { type: ['pro', 'adm'] })

  if (filter) {
    query.andWhere(
      new Brackets((qb) => {
        qb.where('user.firstName LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('user.lastName LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('user.email LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('hospital.name LIKE :filter', { filter: `%${filter}%` })
        qb.orWhere('hospital.province LIKE :filter', { filter: `%${filter}%` })
      })
    )
  }

  if (page > 0 && limit > 0) {
    query.skip((page - 1) * limit).take(limit)
  }

  const [professionals, totalCount] = await query.orderBy('user.creationTime', 'ASC').getManyAndCount()

  return [professionals, totalCount]
}

export const updateProfessional = async (id: number, body: User, user: IUser) => {
  const professional = await getProfessional(id)
  if (!professional) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  const invalidEmail = await User.isEmailUsed(body.email)
  if (invalidEmail && professional.email !== body.email) {
    throw new ApiError(httpStatus.CONFLICT, i18next.t('errors.invalid-email'))
  }

  let hospital: Hospital | null = professional.hospitalId as Hospital
  if (body.hospitalId) {
    hospital = await hospitalService.getHospitalById(body.hospitalId as number)
    if (!hospital) {
      throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
    }
  }

  const updatedProfessional = await myDataSource.getRepository(User).save({
    ...body,
    id,
    updateTime: new Date(),
    updateUser: user.id,
  })
  return Object.assign(professional, {
    ...body,
    updateTime: updatedProfessional.updateTime,
    updateUser: user,
    hospitalId: hospital,
  })
}

export const validateUser = async (id: number, password: string, avatarId: number) => {
  const user = await getNewUserById(id)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }
  const updatedUser = await myDataSource.getRepository(User).save({
    ...user,
    password: await hashPassword(password),
    avatarId,
    isReady: 1,
  })
  Object.assign(user, updatedUser)
  return user.toJSON()
}

export const deleteUser = async (id: number, isPatient: boolean) => {
  let query: FindOptionsWhere<User> = { id, type: In(['pro', 'adm']) }
  if (isPatient) {
    query = { id, type: 'pat' }
  }
  return await myDataSource.getRepository(User).update(query, { isActive: 0 })
}

export const removeUser = async (id: number) => {
  return await myDataSource.getRepository(User).delete(id)
}

export const updateUser = async (id: number, body: UpdateProfile) => {
  const user = await getUserById(id)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }
  const updatedUser = await myDataSource.getRepository(User).save({
    ...user,
    ...body,
    updateTime: new Date(),
  })
  return Object.assign(user.toJSON(), updatedUser)
}

export const resetPassword = async (id: number, password: string) => {
  const user = await getUserById(id)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }
  const updatedUser = await myDataSource.getRepository(User).save({
    ...user,
    password: await hashPassword(password),
  })
  return Object.assign(user.toJSON(), updatedUser)
}

export const resendConfirmationEmail = async (id: number) => {
  const user = await getUserById(id)
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  if (user.isReady) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.user-already-confirmed'))
  }

  const completeToken = await tokenService.generateCompleteProfileToken(user.id)
  await sendRegistrationEmail(user, completeToken)
}

export const updatePatientHospital = async (professional: IUser, patientId: number) => {
  const patient = await getPatient(patientId)
  if (!patient) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }
  const hospital = await hospitalService.getHospitalById(professional.hospitalId as number)
  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
  }
  const updatedPatient = await myDataSource.getRepository(User).save({
    ...patient,
    hospitalId: hospital,
    updateTime: new Date(),
    updateUser: professional.id,
  })
  return Object.assign(patient, {
    ...updatedPatient,
    hospitalId: hospital,
    updateTime: updatedPatient.updateTime,
    updateUser: professional,
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateAdvicesUser = async (body: UpdateAdvices, patientId: number, files: any) => {
  const patient = await getPatient(patientId)
  if (files === undefined) throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.file-not-found'))

  if (patient.nutritionFile) {
    if (files.nutritionFile && files.nutritionFile.length) {
      patient.nutritionFile = (
        await fileService.updateFile(patient.nutritionFile, files.nutritionFile[0] as Express.Multer.File)
      )?.id
    } else if (!body.nutritionFileId) {
      await fileService.removeFile(patient.nutritionFile)
      patient.nutritionFile = null
    }
  } else if (files.nutritionFile && files.nutritionFile.length) {
    patient.nutritionFile = (await fileService.createPDF(files.nutritionFile[0] as Express.Multer.File))?.id
  }

  if (patient.activityFile) {
    if (files.activityFile && files.activityFile.length) {
      patient.activityFile = (
        await fileService.updateFile(patient.activityFile, files.activityFile[0] as Express.Multer.File)
      )?.id
    } else if (!body.activityFileId) {
      await fileService.removeFile(patient.activityFile)
      patient.activityFile = null
    }
  } else if (files.activityFile && files.activityFile.length) {
    patient.activityFile = (await fileService.createPDF(files.activityFile[0] as Express.Multer.File))?.id
  }

  return await myDataSource.getRepository(User).update(
    { id: patient.id },
    {
      activityFile: patient.activityFile,
      nutritionFile: patient.nutritionFile,
      nutritionLink: body.nutritionLink || '',
      nutritionLinkName: body.nutritionLinkName || '',
      activityLink: body.activityLink || '',
      activityLinkName: body.activityLinkName || '',
      generalNutrition: body.generalNutrition,
      generalActivity: body.generalActivity,
    }
  )
}
