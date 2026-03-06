import { ViewEntity, ViewColumn } from 'typeorm'

@ViewEntity({
  name: 'patient_program_in_progress',
  expression: `select "U"."user_id" AS "user_id","U"."id" AS "id","U"."first_name" AS "first_name",
  "U"."last_name" AS "last_name","U"."email" AS "email","H"."name" AS "hospital_name","H"."province" AS "hospital_province",
  (select count("patient_program"."patient_id") from "patient_program" where (("patient_program"."status" <> 4) and ("patient_program"."patient_id" = "U"."id"))) 
  AS "count_programs",(case when ("PP"."id" is not null) then 1 else 0 end) AS "program_on_progress","PP"."current_level" AS "current_level",(select count("L"."id") 
  from "level" "L" where ("L"."program_id" = "PP"."program_id")) AS "total_levels" from (("user" "U" left join "hospital" "H" on(("U"."hospital_id" = "H"."id"))) 
  left join "patient_program" "PP" on((("PP"."patient_id" = "U"."id") and (("PP"."status" = 0) or ("PP"."status" = 1))))) 
  where (("U"."type" = 'pat') and ("U"."is_active" = 1))`,
})
export class PatientProgramInProgressView {
  @ViewColumn({ name: 'user_id' })
  userId: number

  @ViewColumn()
  id: number

  @ViewColumn({ name: 'first_name' })
  firstName: string

  @ViewColumn({ name: 'last_name' })
  lastName: string

  @ViewColumn()
  email: string

  @ViewColumn({ name: 'hospital_name' })
  hospitalName: string

  @ViewColumn({ name: 'hospital_province' })
  hospitalProvince: string

  @ViewColumn({ name: 'count_programs' })
  countPrograms: number

  @ViewColumn({ name: 'program_on_progress' })
  programOnProgress: number

  @ViewColumn({ name: 'current_level' })
  currentLevel: number

  @ViewColumn({ name: 'total_levels' })
  totalLevels: number
}
