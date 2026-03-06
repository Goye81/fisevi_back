import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'

@Entity()
export class Advice {
  @PrimaryGeneratedColumn()
  id: number

  @Column('int', { name: 'activity_file_id' })
  activityFileId: number

  @Column('int', { name: 'nutrition_file_id' })
  nutritionFileId: number
}
