import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'

import { User, PatientLevel } from '.'

@Entity('patient_challenge')
export class PatientChallenge {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'patient_id' })
  @Column('int', { name: 'patient_id' })
  patientId: number

  @ManyToOne(() => PatientLevel)
  @JoinColumn({ name: 'patient_level_id' })
  @Column('int', { name: 'patient_level_id' })
  patientLevelId: number | PatientLevel

  @Column('int', { name: 'effort_level_before', nullable: true })
  effortLvlBefore: number

  @Column('int', { name: 'effort_level_after', nullable: true })
  effortLvlAfter: number

  @Column('varchar', { length: 100, name: 'best_exercise_name', nullable: true })
  bestExercise: string

  @Column('varchar', { length: 100, name: 'worst_exercise_name', nullable: true })
  worstExercise: string

  @Column('varchar', { length: 100, name: 'aerobic_exercise_name', nullable: true })
  aerobicExercise: string

  @Column('datetime', { name: 'start_time' })
  startedAt: Date

  @Column('datetime', { name: 'end_time' })
  finishedAt: Date

  @Column('int')
  duration: number

  @Column('int', { name: 'year_week' })
  yearWeek: number

  @Column('int', { name: 'day_of_the_week' })
  dayOfWeek: number

  @Column('int', { nullable: true })
  points: number
}
