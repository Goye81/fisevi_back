import express from 'express'
import { authMiddleware } from '@/modules/auth/middlewares'

import { adviceController } from '@/modules/advice/controllers'

const router = express.Router()
router.route('/').get(authMiddleware.auth(), adviceController.loadAdviceFiles)
router.route('/quiz').get(authMiddleware.auth(), adviceController.loadQuizData)
router.route('/quiz/:id([0-9]+)').get(authMiddleware.auth(), adviceController.checkQuizAnswer)

export default router
