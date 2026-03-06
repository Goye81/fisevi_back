import express from 'express'

import { authMiddleware, validate } from '@/modules/auth/middlewares'
import { patientChallengeController } from '@/modules/user/controllers'
import { patientChallengeValidation } from '@/modules/user/validations'

const router = express.Router()

router.post(
  '/:sessionId([0-9]+)/rating',
  authMiddleware.auth('pat'),
  validate(patientChallengeValidation.createRating),
  patientChallengeController.ratePatientChallenge
)

export default router
