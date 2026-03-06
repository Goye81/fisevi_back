import type { Request, Response } from 'express'
import httpStatus from 'http-status'

import catchAsync from '@/utils/catchAsync'
import { userService } from '@/modules/user/services'
import { IUser } from '@/modules/user/types/user'

export const createPatient = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const patient = await userService.createPatient(req.body, user)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user: patient,
    },
  })
})

export const getPatients = catchAsync(async (req: Request, res: Response) => {
  const filter: string | null = (req.query.filter as string) || null
  const programId: number = Number(req.query.programId) || 0
  const page: number = Number(req.query.page) || 1
  const limit: number = Number(req.query.limit) || 10
  const [patients, totalCount] = await userService.getPatients(filter, page, limit, programId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      patients,
      totalCount,
    },
  })
})

export const getPatient = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.patientId)
  const patient = await userService.getPatient(id)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      patient,
    },
  })
})

export const updatePatient = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.patientId)
  const user = req.user as IUser
  const patient = await userService.updatePatient(id, req.body, user)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      patient,
    },
  })
})

export const deletePatient = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.patientId)
  await userService.deleteUser(id, true)
  res.send({
    status: httpStatus.ACCEPTED,
    error: false,
    data: {},
  })
})

export const createProfessional = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const professional = await userService.createProfessional(req.body, user)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      professional,
    },
  })
})

export const getProfessionals = catchAsync(async (req: Request, res: Response) => {
  const filter: string | null = (req.query.filter as string) || null
  const page: number = Number(req.query.page) || 0
  const limit: number = Number(req.query.limit) || 0
  const [professionals, totalCount] = await userService.getProfessionals(filter, page, limit)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      professionals,
      totalCount,
    },
  })
})

export const getProfessional = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.professionalId)
  const professional = await userService.getProfessional(id)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      professional,
    },
  })
})

export const updateProfessional = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.professionalId)
  const user = req.user as IUser
  const professional = await userService.updateProfessional(id, req.body, user)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user: professional,
    },
  })
})

export const deleteProfessional = catchAsync(async (req: Request, res: Response) => {
  const id = Number(req.params.professionalId)
  await userService.deleteUser(id, false)
  res.send({
    status: httpStatus.ACCEPTED,
    error: false,
    data: {},
  })
})

export const getProfile = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user,
    },
  })
})

export const updateProfile = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  const updatedUser = await userService.updateUser(user.id, req.body)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user: updatedUser,
    },
  })
})

export const resendConfirmationEmail = catchAsync(async (req: Request, res: Response) => {
  const userId = Number(req.params.userId)
  await userService.resendConfirmationEmail(userId)
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: null,
  })
})

export const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const user = req.user as IUser
  await userService.resetPassword(user.id, req.body.password)
  res.send({
    status: httpStatus.NO_CONTENT,
    error: false,
    data: null,
  })
})

export const updatePatientHospital = catchAsync(async (req: Request, res: Response) => {
  const professional = req.user as IUser
  const patientId = Number(req.params.patientId)
  const updatedUser = await userService.updatePatientHospital(professional, patientId)
  res.send({
    status: httpStatus.OK,
    error: false,
    data: {
      user: updatedUser,
    },
  })
})

export const updatePatientAdvices = catchAsync(async (req: Request, res: Response) => {
  const files = req.files
  const patientId = Number(req.params.patientId)
  const updatedUser = await userService.updateAdvicesUser(req.body, patientId, files)

  res.send({
    status: httpStatus.OK,
    error: false,
    data: updatedUser.affected,
  })
})
