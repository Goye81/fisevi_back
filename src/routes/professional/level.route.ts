import express from 'express'

import { levelController, levelExerciseController } from '@/modules/program/controllers'
import { levelValidation } from '@/modules/program/validations'
import { validate, authMiddleware } from '@/modules/auth/middlewares'
import multer from '@/config/multer'

const router = express.Router()

router
  .route('/')
  .get(authMiddleware.auth('pro', 'adm'), levelController.getLevels)
  .post(authMiddleware.auth('pro', 'adm'), validate(levelValidation.createLevel), levelController.createLevel)

router
  .route('/:id([0-9]+)')
  .get(authMiddleware.auth('pro', 'adm'), levelController.getLevelById)
  .put(authMiddleware.auth('pro', 'adm'), validate(levelValidation.updateLevel), levelController.updateLevel)
  .delete(authMiddleware.auth('pro', 'adm'), levelController.deleteLevel)

router
  .route('/:id([0-9]+)/file')
  .put(authMiddleware.auth('pro', 'adm'), multer.single('file'), levelController.updateLevelFile)
  .delete(authMiddleware.auth('pro', 'adm'), levelController.deleteLevelFile)

router
  .route('/:levelId([0-9]+)/assign/:exerciseId([0-9]+)')
  .post(authMiddleware.auth('pro', 'adm'), levelExerciseController.assignExercise)

router
  .route('/:levelId([0-9]+)/reorder')
  .post(
    authMiddleware.auth('pro', 'adm'),
    validate(levelValidation.reorderExercises),
    levelExerciseController.reorderExercises
  )

router
  .route('/exercise/:id([0-9]+)')
  .delete(authMiddleware.auth('pro', 'adm'), levelExerciseController.deleteLevelExercise)

router.route('/by-program/:programId([0-9]+)').get(authMiddleware.auth('pro', 'adm'), levelController.getLevels)

export default router
