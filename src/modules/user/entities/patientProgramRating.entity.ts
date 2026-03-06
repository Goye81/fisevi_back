import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'

import { PatientProgram } from '.'

@Entity('patient_program_rating')
export class PatientProgramRating {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => PatientProgram)
  @JoinColumn({ name: 'patient_program_id' })
  @Column('int', { name: 'patient_program_id' })
  patientProgramId: number | PatientProgram

  @Column('int', { name: 'rating_program_exercises' })
  ratingProgramExercises: number

  @Column('int', { name: 'rating_platform_experience' })
  ratingPlatformExperience: number

  @Column('varchar', { nullable: true, length: 250, name: 'improvement_feedback' })
  improvementFeedback: string
}
