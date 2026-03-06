import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'

import { User } from '.'
import { Program } from '@/modules/program/entities'

@Entity('patient_program')
export class PatientProgram {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  @Column('int', { name: 'patient_id' })
  patientId: number

  @ManyToOne(() => Program)
  @JoinColumn({ name: 'program_id' })
  @Column('int', { name: 'program_id' })
  programId: number | Program

  @ManyToOne(() => User)
  @JoinColumn({ name: 'professional_id' })
  @Column('int', { name: 'professional_id' })
  professionalId: number

  @Column('int')
  status: number

  @Column('int', { name: 'current_level', default: 1, nullable: true })
  currentLevel: number | null

  @Column('date', { name: 'start_date' })
  startAt: Date

  @Column('date', { nullable: true, name: 'completion_date' })
  finishAt: Date

  @Column('int', { nullable: true, name: 'program_feedback' })
  programFeedback: number

  @Column('int', { nullable: true, name: 'platform_feedback' })
  platformFeedback: number

  @Column('varchar', { nullable: true, length: 255, name: 'improvement_feedback' })
  improvementFeedback: string
}
