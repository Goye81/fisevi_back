export interface NewPatientSession {
  startedAt: Date
  finishedAt: Date
  patientProgramId: number
}

export interface NewSessionBody extends Omit<NewPatientSession, 'patientProgramId'> {}

export interface PatientChallenge {
  effortLvlBefore: number
  effortLvlAfter: number
  bestExercise: string
  worstExercise: string
  aerobicExercise: string
}

export interface PatientChallengeBody {
  S1: number
  S2: number
  Q1: string
  Q2: string
  Q3: string
}
