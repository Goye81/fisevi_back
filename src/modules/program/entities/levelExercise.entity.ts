import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'

import { Exercise } from '@/modules/exercise/entities'
import { Level } from '.'

@Entity('level_exercise')
export class LevelExercise {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Level)
  @JoinColumn({ name: 'level_id' })
  @Column('int', { name: 'level_id' })
  levelId: number | Level

  @ManyToOne(() => Exercise)
  @JoinColumn({ name: 'exercise_id' })
  @Column('int', { name: 'exercise_id' })
  exerciseId: number | Exercise

  @Column('int')
  order: number
}
