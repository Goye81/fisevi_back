import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  JoinColumn,
  OneToOne,
  AfterLoad,
} from 'typeorm'

import { User } from '@/modules/user/entities'
import { File } from '@/modules/general/entities'

@Entity()
export class Program {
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

  @Column('tinyint', { name: 'is_ready', default: 0 })
  isReady: number

  @Column('tinyint', { name: 'is_public', default: 0 })
  isPublic: number

  @Column('tinyint', { name: 'is_active', default: 1 })
  isActive: number

  @Column('varchar', { length: 100 })
  name: string

  @Column('varchar', { length: 255, nullable: true })
  description: string

  @Column('varchar', { length: 30, nullable: true })
  category: string

  @OneToOne(() => File)
  @JoinColumn({ name: 'pdf_file' })
  @Column('int', { name: 'pdf_file', nullable: true })
  pdfFile: number | null | File

  @OneToOne(() => File)
  @JoinColumn({ name: 'thumbnail_id' })
  @Column('int', { name: 'thumbnail_id', nullable: true })
  thumbnailId: number | null | File

  @ManyToOne(() => User)
  @JoinColumn({ name: 'medal_prodigy_level' })
  @Column('int', { name: 'medal_prodigy_level', nullable: true })
  medalProdigyLevel: number | null

  @Column('tinyint', { name: 'has_medal_dedication', default: 0 })
  hasMedalDedication: number

  @Column('tinyint', { name: 'has_medal_intensity', default: 0 })
  hasMedalIntensity: number

  hasMedalProdigy: boolean

  @AfterLoad()
  private initProgram() {
    this.hasMedalProdigy = !!this.medalProdigyLevel
  }
}
