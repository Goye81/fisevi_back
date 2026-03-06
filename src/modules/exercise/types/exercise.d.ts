export interface NewExercise {
  isActive: number
  isReady: number
  isPublic: number
  name: string
  type: string
  pdfFile: number
  youtubeId?: string
}

export interface IExercise extends NewExercise {
  id: number
  creationTime: Date
  creationUser: number
  updateTime: Date
  updateUser: number
}
