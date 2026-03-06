import httpStatus from 'http-status'

import { myDataSource } from '@/config/app-data-source'
import { User, PatientSomatometry } from '@/modules/user/entities'
import { NewPatientSomatometry } from '@/modules/user/types/patientSomatometry'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'

export const createPatientSomatometry = async (
  patientId: number,
  userId: number,
  somatometry: NewPatientSomatometry
) => {
  const patient = await myDataSource.getRepository(User).findOne({ where: { id: patientId } })
  if (!patient) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  const bmi = somatometry.weight / (somatometry.height / 100) ** 2

  return await myDataSource.getRepository(PatientSomatometry).save({
    ...somatometry,
    bmi,
    patientId,
    professionalId: userId,
  })
}

export const getPatientSomatometries = async (patientId: number, page: number, limit: number) => {
  const patient = await myDataSource.getRepository(User).findOne({ where: { id: patientId } })
  if (!patient) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.user-not-found'))
  }

  const query = myDataSource
    .getRepository(PatientSomatometry)
    .createQueryBuilder('somatometry')
    .where('somatometry.patientId = :patientId', { patientId })
    .orderBy('somatometry.date', 'DESC')
    .addOrderBy('somatometry.id', 'DESC')
  if (page > 0 && limit > 0) {
    query.skip((page - 1) * limit).take(limit)
  }

  const [somatometries, total] = await query.getManyAndCount()
  return [somatometries, total]
}
