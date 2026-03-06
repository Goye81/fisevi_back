import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, JoinColumn } from 'typeorm'

import { User } from '@/modules/user/entities'

@Entity('user_token')
export class Token {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  @Column('int', { name: 'user_id' })
  userId: number

  @CreateDateColumn()
  creation_time: Date

  @Column('varchar', { length: 255 })
  token: string

  @Column('datetime', { name: 'valid_until' })
  validUntil: Date

  @Column('tinyint', { name: 'is_revoked', default: 0 })
  isRevoked: number

  @Column('enum', { enum: ['refresh', 'resetPassword', 'completeProfile'] })
  type: string
}
