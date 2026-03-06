import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm'
import { Question } from '@/modules/advice/entities/question.entity'

@Entity()
export class QuestionAnswer {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Question)
  @JoinColumn({ name: 'question_id' })
  @Column('int', { name: 'question_id' })
  questionId: number | Question

  @Column('varchar', { length: 250 })
  text: string

  @Column('int', { name: 'is_correct' })
  isCorrect: number
}
