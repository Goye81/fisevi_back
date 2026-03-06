import { ViewColumn, ViewEntity } from 'typeorm'

@ViewEntity({
  name: 'session_patient',
  expression:
    'SELECT DATE(start_time) as date, patient_id, COUNT(1) as total  FROM `patient_challenge` GROUP BY date, patient_id',
})
export class PatientSessionView {
  @ViewColumn({ name: 'date' })
  date: Date

  @ViewColumn({ name: 'patient_id' })
  patientId: number

  @ViewColumn({ name: 'total' })
  total: number
}
