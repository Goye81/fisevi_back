import express from 'express'

import { authMiddleware } from '@/modules/auth/middlewares'
import { authController } from '@/modules/auth/controllers'
import { authValidation } from '@/modules/auth/validations'
import { validate } from '@/modules/auth/middlewares'

const router = express.Router()

router.post('/login', validate(authValidation.login), authController.login)
router.post('/logout', validate(authValidation.logout), authController.logout)
router.post('/refresh-token', validate(authValidation.refreshTokens), authController.refreshTokens)
router.post('/forgot-password', validate(authValidation.forgotPassword), authController.forgotPassword)
router.post('/check-reset-password-token', validate(authValidation.checkToken), authController.checkResetPasswordToken)
router.post('/reset-password', validate(authValidation.resetPassword), authController.resetPassword)
router.post(
  '/check-complete-profile-token',
  validate(authValidation.checkToken),
  authController.checkCompleteProfileToken
)
router.post('/complete-profile', validate(authValidation.completeProfile), authController.completeProfile)
router.route('/profile').get(authMiddleware.auth(), authController.getProfile)

export default router
