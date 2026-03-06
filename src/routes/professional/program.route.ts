import express from 'express'

import { programController } from '@/modules/program/controllers'
import { programValidation } from '@/modules/program/validations'
import { validate, authMiddleware } from '@/modules/auth/middlewares'

import multer from '@/config/multer'

const router = express.Router()

router
  .route('/')
  .get(authMiddleware.auth('pro', 'adm'), programController.getPrograms)
  .post(
    authMiddleware.auth('pro', 'adm'),
    multer.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'file', maxCount: 1 },
    ]),
    validate(programValidation.createProgram),
    programController.createProgram
  )

router
  .route('/:id([0-9]+)')
  .get(authMiddleware.auth('pro', 'adm'), programController.getProgram)
  .put(
    authMiddleware.auth('pro', 'adm'),
    multer.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'file', maxCount: 1 },
    ]),
    validate(programValidation.updateProgram),
    programController.updateProgram
  )
  .delete(authMiddleware.auth('pro', 'adm'), programController.deleteProgram)

router.route('/:id([0-9]+)/sessions').get(authMiddleware.auth('pro', 'adm'), programController.getProgramSessions)

router.route('/:id([0-9]+)/copy').post(authMiddleware.auth('pro', 'adm'), programController.copyProgram)
router.route('/:id([0-9]+)/prodigy').put(authMiddleware.auth('pro', 'adm'), programController.setProdigyLevel)

export default router
