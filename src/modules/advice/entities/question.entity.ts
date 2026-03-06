import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'

@Entity()
export class Question {
  @PrimaryGeneratedColumn()
  id: number

  @Column('int', { name: 'type' })
  type: number

  @Column('int', { name: 'show_on_success' })
  showOnSuccess: number

  @Column('int', { name: 'show_on_error' })
  showOnError: number

  @Column('varchar', { length: 250 })
  feedback: string

  @Column('text', {})
  text: string
}
