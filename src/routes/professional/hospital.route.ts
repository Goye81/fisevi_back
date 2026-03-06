import express from 'express'

import { hospitalController } from '@/modules/hospital/controllers'
import { hospitalValidation } from '@/modules/hospital/validations'
import { validate, authMiddleware } from '@/modules/auth/middlewares'

const router = express.Router()

router
  .route('/')
  .get(authMiddleware.auth('pro', 'adm'), hospitalController.getHospitals)
  .post(authMiddleware.auth('adm'), validate(hospitalValidation.createHospital), hospitalController.createHospital)

router
  .route('/:id([0-9]+)')
  .get(authMiddleware.auth('adm'), hospitalController.getHospital)
  .put(authMiddleware.auth('adm'), validate(hospitalValidation.updateHospital), hospitalController.updateHospital)
  .delete(authMiddleware.auth('adm'), hospitalController.deleteHospital)

export default router
