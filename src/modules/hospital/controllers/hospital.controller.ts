import httpStatus from 'http-status'
import { Request, Response } from 'express'

import catchAsync from '@/utils/catchAsync'
import { hospitalService } from '@/modules/hospital/services'
import type { IUser } from '@/modules/user/types/user'

export const getHospital = catchAsync(async (req: Request, res: Response) => {
  const hospitalId = Number(req.params.id)
  const hospital = await hospitalService.getHospital(hospitalId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      hospital,
    },
  })
})

export const getHospitals = catchAsync(async (req: Request, res: Response) => {
  const filter: string | null = (req.query.filter as string) || null
  const orderBy: string | null = (req.query.orderBy as string) || null
  const orderType: string | null = (req.query.orderType as string) || null
  const hospitals = await hospitalService.getHospitals(filter, orderBy, orderType)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      hospitals,
    },
  })
})

export const createHospital = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const hospital = await hospitalService.createHospital(req.body, user.id)
  res.send({
    status: httpStatus.CREATED,
    error: false,
    data: {
      hospital,
    },
  })
})

export const updateHospital = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const hospitalId = Number(req.params.id)
  const hospital = await hospitalService.updateHospital(hospitalId, req.body, user.id)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      hospital,
    },
  })
})

export const deleteHospital = catchAsync(async (req: Request, res: Response) => {
  // TODO: Check the hospital is not used in any user before deleting
  const hospitalId = Number(req.params.id)
  await hospitalService.deleteHospital(hospitalId)
  res.send({
    status: httpStatus.NO_CONTENTs,
    error: false,
    data: {},
  })
})
