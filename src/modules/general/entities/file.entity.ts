import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm'

@Entity()
export class File {
  @PrimaryGeneratedColumn()
  id: number

  @Column('varchar', { length: 100 })
  type: string

  @Column('varchar', { name: 'filename', length: 100 })
  fileName: string

  @Column('varchar', { length: 100 })
  route: string
}
