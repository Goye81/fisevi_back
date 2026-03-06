import express from 'express'

import { authMiddleware, validate } from '@/modules/auth/middlewares'
import { patientChallengeController, userController } from '@/modules/user/controllers'
import { userValidation } from '@/modules/user/validations'

const router = express.Router()

router
  .get('/profile', authMiddleware.auth(), userController.getProfile)
  .post('/profile', authMiddleware.auth(), validate(userValidation.updateProfile), userController.updateProfile)

router.post(
  '/reset-password',
  authMiddleware.auth(),
  validate(userValidation.resetPassword),
  userController.resetPassword
)

router
  .route('/patient-session/:patientId([0-9]+)')
  .get(authMiddleware.auth(), patientChallengeController.getPatientSessions)

export default router
