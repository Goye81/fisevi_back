import { IHospital } from '@/modules/hospital/types/hospital'

export interface NewProfessional {
  firstName: string
  lastName: string
  type: string
  email: string
  hospitalId: number
  isActive: number
}

export interface NewPatient {
  firstName: string
  lastName: string
  sex: string
  email: string
  userId: string
  birthDate: Date
  isActive?: number
  motherNames?: string
  motherPhone?: string
  motherEmail?: string
  fatherNames?: string
  fatherPhones?: string
  fatherEmail?: string
  hospitalId: number
}

export interface IUser {
  id: number
  creationTime: Date
  creationUser: number
  updateTime: Date
  updateUser: number
  email: string
  isActive: number
  type: string
  firstName: string
  lastName: string
  avatarNumber?: number
  username?: string
  dni?: string
  motherNames?: string
  motherPhone?: string
  motherEmail?: string
  fatherNames?: string
  fatherPhones?: string
  fatherEmail?: string
  birthDate?: Date
  nutritionFile?: number | null
  activityFile?: number | null
  hospitalId: number | IHospital
}

export interface UpdateProfile {
  avatarId?: number
}

export interface UpdateAdvices {
  nutritionFile?: number | null
  activityFile?: number | null
  nutritionLink?: string
  nutritionLinkName?: string
  activityLink?: string
  activityLinkName?: string
  generalNutrition?: number
  generalActivity?: number
  nutritionFileId?: number
  activityFileId?: number
}
