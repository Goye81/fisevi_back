import httpStatus from 'http-status'

import { myDataSource } from '@/config/app-data-source'
import { PatientProgram, PatientProgramRating } from '@/modules/user/entities'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'

export const isProgramRated = async (patientProgramId: number) => {
  const program = await myDataSource.getRepository(PatientProgram).findOne({ where: { id: patientProgramId } })
  if (!program) throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-program-not-found'))

  return await myDataSource.getRepository(PatientProgramRating).exist({ where: { patientProgramId } })
}

export const saveProgramRating = async (
  patientProgramId: number,
  ratingProgramExercises: number,
  ratingPlatformExperience: number,
  improvementFeedback: string
) => {
  const program = await myDataSource.getRepository(PatientProgram).findOne({ where: { id: patientProgramId } })
  if (!program) throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.patient-program-not-found'))

  const model = await myDataSource.getRepository(PatientProgramRating).save({
    patientProgramId,
    ratingProgramExercises,
    ratingPlatformExperience,
    improvementFeedback,
  })
  return model?.id || 0
}
