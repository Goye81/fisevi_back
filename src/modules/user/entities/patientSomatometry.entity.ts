import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'

import { User } from '.'

@Entity('patient_somatometry')
export class PatientSomatometry {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  patientId: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'professional_id' })
  professionalId: number

  @Column('date')
  date: Date

  @Column('int', { nullable: true })
  age: number

  @Column('int', { nullable: true })
  height: number

  @Column('decimal', { nullable: true })
  weight: number

  @Column('int', { nullable: true })
  body_fat: number

  @Column('decimal', { nullable: true })
  bmi: number

  @Column('decimal', { name: 'vo2_max', nullable: true })
  vo2Max: number

  @Column('int', { nullable: true })
  tanner: number
}
