import { Entity, Column, PrimaryColumn } from 'typeorm'

@Entity()
export class Configuration {
  @PrimaryColumn('varchar', { length: 45 })
  parameter: string

  @Column('varchar', { length: 45 })
  value: string
}
