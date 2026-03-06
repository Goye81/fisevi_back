import type { Request, Response } from 'express'
import httpStatus from 'http-status'

import catchAsync from '@/utils/catchAsync'
import { patientSomatometryService } from '@/modules/user/services'
import type { IUser } from '@/modules/user/types/user'

export const createPatientSomatometry = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const patientId = Number(req.params.patientId)
  const somatometry = await patientSomatometryService.createPatientSomatometry(patientId, user.id, req.body)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      somatometry,
    },
  })
})

export const getPatientSomatometries = catchAsync(async (req: Request, res: Response) => {
  const patientId = Number(req.params.patientId)
  const page = Number(req.query.page) | 0
  const limit = Number(req.query.limit) | 0
  const [somatometries, total] = await patientSomatometryService.getPatientSomatometries(patientId, page, limit)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      somatometries,
      total,
    },
  })
})
