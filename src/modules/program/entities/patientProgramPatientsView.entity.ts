import { ViewColumn, ViewEntity } from 'typeorm'

@ViewEntity({
  name: 'patient_program_patients',
  expression: `select "program"."id" AS "id", "program"."thumbnail_id", "program"."creation_time" AS "creation_time","program"."creation_user" AS "creation_user","program"."update_time" AS 
  "update_time","program"."update_user" AS "update_user","program"."is_ready" AS "is_ready","program"."is_public" AS "is_public","program"."is_active" AS "is_active","program"."name" AS "name",
  "program"."description" AS "description","program"."category" AS "category",(select count(distinct "patient_program"."patient_id") from "patient_program" 
  where (("patient_program"."program_id" = "program"."id") and ("patient_program"."status" <> 4))) AS "patients" from "program"`,
})
export class PatientProgramPatientsView {
  @ViewColumn()
  id: number

  @ViewColumn({ name: 'thumbnail_id' })
  thumbnailId: number

  @ViewColumn({ name: 'creation_time' })
  creationTime: Date

  @ViewColumn({ name: 'creation_user' })
  creationUser: number

  @ViewColumn({ name: 'update_time' })
  updateTime: Date

  @ViewColumn({ name: 'update_user' })
  updateUser: number

  @ViewColumn({ name: 'is_ready' })
  isReady: number

  @ViewColumn({ name: 'is_public' })
  isPublic: number

  @ViewColumn({ name: 'is_active' })
  isActive: number

  @ViewColumn()
  name: string

  @ViewColumn()
  description: string

  @ViewColumn()
  category: string

  @ViewColumn()
  patients: number
}
