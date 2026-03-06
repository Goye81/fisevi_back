import express from 'express'

import { authMiddleware, validate } from '@/modules/auth/middlewares'
import { patientProgramController } from '@/modules/user/controllers'
import { patientProgramValidation } from '@/modules/user/validations'

const router = express.Router()

router.get('/', authMiddleware.auth('pat'), patientProgramController.getAssignedProgramsByPatient)
router.get('/:patientProgramId([0-9]+)', authMiddleware.auth('pat'), patientProgramController.getAssignedProgram)

router
  .route('/:patientProgramId([0-9]+)/rating')
  .post(
    authMiddleware.auth('pat'),
    validate(patientProgramValidation.rateProgram),
    patientProgramController.savePatientProgramRating
  )

export default router
