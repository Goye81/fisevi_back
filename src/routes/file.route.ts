import express from 'express'

import { fileController } from '@/modules/general/controllers'
import { authMiddleware } from '@/modules/auth/middlewares'

const router = express.Router()

router.get('/:id([0-9]+)', authMiddleware.auth(), fileController.downloadFile)

export default router
