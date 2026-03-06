import express from 'express'

import { exerciseController } from '@/modules/exercise/controllers'
import { exerciseValidation } from '@/modules/exercise/validations'
import { validate, authMiddleware } from '@/modules/auth/middlewares'

import multer from '@/config/multer'

const router = express.Router()

router
  .route('/')
  .get(authMiddleware.auth('pro', 'adm'), exerciseController.getExercises)
  .post(
    authMiddleware.auth('pro', 'adm'),
    multer.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'file', maxCount: 1 },
    ]),
    validate(exerciseValidation.upsertExercise),
    exerciseController.createExercise
  )

router
  .route('/:id([0-9]+)')
  .get(authMiddleware.auth('pro', 'adm'), exerciseController.getExercise)
  .put(
    authMiddleware.auth('pro', 'adm'),
    multer.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'file', maxCount: 1 },
    ]),
    validate(exerciseValidation.upsertExercise),
    exerciseController.updateExercise
  )
  .delete(authMiddleware.auth('pro', 'adm'), exerciseController.deleteExercise)

router.route('/:id([0-9]+)/copy').post(authMiddleware.auth('pro', 'adm'), exerciseController.copyExercise)

export default router
