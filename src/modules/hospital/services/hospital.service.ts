import httpStatus from 'http-status'
import { FindOptionsOrder, FindOptionsWhere, Like, FindOptionsOrderValue } from 'typeorm'

import { myDataSource } from '@/config/app-data-source'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import { Hospital } from '@/modules/hospital/entities'
import type { NewHospital, IHospital } from '@/modules/hospital/types/hospital'
import { User } from '@/modules/user/entities'

export const getHospitalById = async (id: number) => {
  return await myDataSource.getRepository(Hospital).findOneBy({ id })
}

export const getHospital = async (id: number) => {
  const hospital = await myDataSource.getRepository(Hospital).findOne({
    relations: ['creationUser', 'updateUser'],
    where: { id },
  })

  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
  }

  return hospital
}

export const getHospitals = async (name: string | null, orderBy: string | null, orderType: string | null) => {
  const type: FindOptionsOrderValue = orderType ? (orderType.toUpperCase() as FindOptionsOrderValue) : 'ASC'
  let query: FindOptionsWhere<Hospital> | FindOptionsWhere<Hospital>[] = {}
  let order: FindOptionsOrder<Hospital> = {}
  if (name) {
    query = [
      {
        name: Like(`%${name}%`),
      },
      {
        province: Like(`%${name}%`),
      },
    ]
  }
  if (orderBy) {
    order = { [orderBy]: type }
  }
  const hospitals = await myDataSource.getRepository(Hospital).find({
    order,
    relations: ['creationUser', 'updateUser'],
    where: query,
  })
  return hospitals
}

export const createHospital = async (newHospital: NewHospital, professionalId: number) => {
  const hospital = await myDataSource
    .getRepository(Hospital)
    .findOne({ where: { name: newHospital.name, province: newHospital.province } })

  if (hospital) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.hospital-already-exists'))
  }
  return await myDataSource
    .getRepository(Hospital)
    .save({ ...newHospital, creationUser: professionalId, updateUser: professionalId })
}

export const updateHospital = async (id: number, body: IHospital, professionalId: number) => {
  const hospital = await getHospitalById(id)
  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
  }

  const hospitalWithSameName = await myDataSource.getRepository(Hospital).findOne({
    where: { name: body.name, province: body.province },
  })

  if (hospitalWithSameName && hospitalWithSameName.id !== id) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.hospital-already-exists'))
  }

  const updatedExercise = await myDataSource.getRepository(Hospital).save({
    ...body,
    id,
    updateTime: new Date(),
    updateUser: professionalId,
  })
  return Object.assign(hospital, updatedExercise)
}

export const deleteHospital = async (id: number) => {
  const hospital = await getHospitalById(id)
  if (!hospital) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.hospital-not-found'))
  }
  const hospitalHasUsers = await myDataSource.getRepository(User).findOne({
    where: { hospitalId: id },
  })

  if (hospitalHasUsers) {
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.resource-is-used'))
  }

  return await myDataSource.getRepository(Hospital).delete(id)
}
