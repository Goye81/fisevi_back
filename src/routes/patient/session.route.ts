import express from 'express'

import { authMiddleware, validate } from '@/modules/auth/middlewares'
import { patientChallengeController } from '@/modules/user/controllers'
import { patientChallengeValidation } from '@/modules/user/validations'

const router = express.Router()

router.post(
  '/:levelId([0-9]+)/session',
  authMiddleware.auth('pat'),
  validate(patientChallengeValidation.createUserSession),
  patientChallengeController.createPatientChallenge
)

export default router
