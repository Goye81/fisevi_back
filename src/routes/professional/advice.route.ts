import express from 'express'
import { authMiddleware } from '@/modules/auth/middlewares'

import { adviceController } from '@/modules/advice/controllers'
import multer from '@/config/multer'

const router = express.Router()
router.route('/').put(
  authMiddleware.auth('pro', 'adm'),
  multer.fields([
    { name: 'nutritionFile', maxCount: 1 },
    { name: 'activityFile', maxCount: 1 },
  ]),
  adviceController.updateAdviceFiles
)

export default router
