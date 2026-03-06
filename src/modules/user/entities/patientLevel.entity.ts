import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'

import { User, PatientProgram } from '.'
import { Level } from '@/modules/program/entities'

@Entity('patient_level')
export class PatientLevel {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  @Column('int', { name: 'patient_id' })
  patientId: number

  @ManyToOne(() => PatientProgram)
  @JoinColumn({ name: 'patient_program_id' })
  @Column('int', { name: 'patient_program_id' })
  patientProgramId: number | PatientProgram

  @ManyToOne(() => Level)
  @JoinColumn({ name: 'level_id' })
  @Column('int', { name: 'level_id' })
  levelId: number | Level

  @Column('int', { name: 'order' })
  order: number

  @Column('date', { name: 'start_date' })
  startDate: Date

  @Column('date', { name: 'end_date' })
  endDate: Date

  @Column('int', { name: 'is_rated', default: 0 })
  isRated: number
}
