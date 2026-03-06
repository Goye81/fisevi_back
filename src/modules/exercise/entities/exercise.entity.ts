import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  OneToOne,
} from 'typeorm'

import { User } from '@/modules/user/entities'
import { File } from '@/modules/general/entities'

@Entity()
export class Exercise {
  @PrimaryGeneratedColumn()
  id: number

  @CreateDateColumn({ name: 'creation_time' })
  creationTime: Date

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date

  @ManyToOne(() => User)
  @JoinColumn({ name: 'creation_user' })
  @Column('int', { name: 'creation_user' })
  creationUser: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'update_user' })
  @Column('int', { name: 'update_user' })
  updateUser: number

  @Column('tinyint', { name: 'is_active', default: 1 })
  isActive: number

  @Column('tinyint', { name: 'is_ready', default: 0 })
  isReady: number

  @Column('tinyint', { name: 'is_public', default: 0 })
  isPublic: number

  @Column('varchar', { length: 50 })
  name: string

  @Column('varchar', { length: 3 })
  type: string

  @Column('int', { default: 3 })
  points: number

  @Column('varchar', { length: 20, name: 'youtube_id', nullable: true })
  youtubeId: string

  @OneToOne(() => File)
  @JoinColumn({ name: 'pdf_file' })
  @Column('int', { name: 'pdf_file', nullable: true })
  pdfFile: number | null | File

  @Column('int', { name: 'thumbnail_id', nullable: true })
  thumbnailId: number | null
}
