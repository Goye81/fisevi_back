import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'

import { Program } from '.'
import { File } from '@/modules/general/entities'

@Entity()
export class Level {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Program)
  @JoinColumn({ name: 'program_id' })
  @Column({ name: 'program_id', select: true })
  programId: number | Program

  @Column('tinyint', { name: 'is_ready', default: 0 })
  isReady: number

  @Column('int')
  order: number

  @ManyToOne(() => File)
  @JoinColumn({ name: 'explanation_file' })
  @Column({ name: 'explanation_file', select: true, nullable: true })
  fileId: number | null | File

  @Column('int')
  weeks: number

  @Column('int', { name: 'min_challenges' })
  minChallenges: number
}
