export interface NewLevel {
  programId: number
  isReady: number
  order: number
  fileId: number
  weeks: number
  minChallenges: number
}

export interface ILevel extends NewLevel {
  id: number
}
