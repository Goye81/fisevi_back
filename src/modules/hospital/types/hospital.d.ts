export interface NewHospital {
  name: string
  province: string
}
export interface IHospital extends NewHospital {
  id: number
}

export interface IHospital {
  id: number
  name: string
  province: string
  creationTime: Date
  creationUser: number
  updateTime: Date
  updateUser: number
}
