import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  BaseEntity,
  AfterLoad,
} from 'typeorm'

import { Hospital } from '@/modules/hospital/entities'

@Entity()
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number

  @Index({ unique: true })
  @Column('varchar', { length: 255 })
  email: string

  @CreateDateColumn({ name: 'creation_time' })
  creationTime: Date

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date

  @ManyToOne(() => User)
  @JoinColumn({ name: 'creation_user' })
  creationUser: number

  @ManyToOne(() => User)
  @JoinColumn({ name: 'update_user' })
  updateUser: number

  @Column('tinyint', { default: 1, name: 'is_active' })
  isActive: number

  @Column('tinyint', { default: 0, name: 'is_ready' })
  isReady: number

  @Column('varchar', { default: 'pat', length: 3 })
  type: string

  @Column('varchar', { length: 50, name: 'first_name' })
  firstName: string

  @Column('varchar', { length: 50, name: 'last_name' })
  lastName: string

  @Column('enum', { enum: ['male', 'female'] })
  sex: string

  @Column('char', { length: 64, nullable: true })
  password?: string

  @Column('int', { nullable: true, name: 'avatar_number' })
  avatarId: number

  @Column('varchar', { length: 100, nullable: true, name: 'user_id' })
  userId?: string

  @Column('varchar', { length: 100, nullable: true, name: 'mothers_names' })
  motherNames?: string

  @Column('varchar', { length: 20, nullable: true, name: 'mothers_phone' })
  motherPhone?: string

  @Column('varchar', { length: 255, nullable: true, name: 'mothers_email' })
  motherEmail?: string

  @Column('varchar', { length: 100, nullable: true, name: 'fathers_names' })
  fatherNames?: string

  @Column('varchar', { length: 20, nullable: true, name: 'fathers_phones' })
  fatherPhones?: string

  @Column('varchar', { length: 255, nullable: true, name: 'fathers_emails' })
  fatherEmail?: string

  @Column('date', { nullable: true, name: 'date_of_birth' })
  birthDate?: Date

  @Column('int', { nullable: true, name: 'nutrition_file' })
  nutritionFile?: number | null

  @Column('int', { nullable: true, name: 'activity_file' })
  activityFile?: number | null

  @Column('varchar', { nullable: true, name: 'nutrition_link' })
  nutritionLink?: string

  @Column('varchar', { nullable: true, name: 'activity_link' })
  activityLink?: string

  @Column('varchar', { nullable: true, name: 'nutrition_link_name' })
  nutritionLinkName?: string

  @Column('varchar', { nullable: true, name: 'activity_link_name' })
  activityLinkName?: string

  @Column('int', { nullable: true, name: 'general_activity' })
  generalActivity?: number

  @Column('int', { nullable: true, name: 'general_nutrition' })
  generalNutrition?: number

  @ManyToOne(() => Hospital)
  @JoinColumn({ name: 'hospital_id' })
  @Column('int', { nullable: true, name: 'hospital_id' })
  hospitalId: number | Hospital

  name: string
  isAdmin: boolean
  hospital: string

  @AfterLoad()
  private generateName() {
    this.name = `${this.lastName}, ${this.firstName}`
  }

  @AfterLoad()
  private generateIsAdmin() {
    this.isAdmin = this.type === 'adm'
  }

  @AfterLoad()
  private generateHospital() {
    this.hospital = this.hospitalId ? (this.hospitalId as Hospital).name : ''
  }

  public toJSON() {
    delete this.password
    return this
  }

  static async isEmailUsed(email: string) {
    return (await this.find({ where: { email } })).length > 0
  }
}
