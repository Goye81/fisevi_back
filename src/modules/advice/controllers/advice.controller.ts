import catchAsync from '@/utils/catchAsync'
import { Request, Response } from 'express'

import httpStatus from 'http-status'
import { adviceService } from '@/modules/advice/services'

export const loadAdviceFiles = catchAsync(async (req: Request, res: Response) => {
  const advice = await adviceService.getGeneralAdviceColumn()

  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      advice,
    },
  })
})

export const updateAdviceFiles = catchAsync(async (req: Request, res: Response) => {
  const files = req.files
  const updatedUser = await adviceService.updateAdviceFiles(req.body, files)

  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      advice: updatedUser,
    },
  })
})

export const loadQuizData = catchAsync(async (req: Request, res: Response) => {
  const questions = await adviceService.getQuizData()

  res.send({
    status: httpStatus.OK,
    error: false,
    data: { questions },
  })
})

export const checkQuizAnswer = catchAsync(async (req: Request, res: Response) => {
  const answerId = Number(req.params.id)
  const [success, medalEarned] = await adviceService.getAnswerResult(answerId)

  res.send({
    status: httpStatus.OK,
    error: false,
    data: { success, medalEarned },
  })
})
