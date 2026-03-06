import { User } from '@/modules/user/entities'
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  JoinColumn,
  ManyToOne,
  UpdateDateColumn,
} from 'typeorm'

@Entity()
export class Hospital {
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

  @Column('varchar', { length: 50 })
  name: string

  @Column('varchar', { length: 30 })
  province: string
}
