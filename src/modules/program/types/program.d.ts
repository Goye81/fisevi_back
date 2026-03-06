export interface NewProgram {
  isReady: number
  isPublic: number
  isActive: number
  name: string
  description?: string
  category?: string
}

export interface IProgram extends NewProgram {
  id: number
  creationTime: Date
  creationUser: number
  thumbnail?: number
  pdfId?: number
  updateTime: Date
  updateUser: number
}
