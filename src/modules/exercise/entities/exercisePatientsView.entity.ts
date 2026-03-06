import { ViewColumn, ViewEntity } from 'typeorm'

@ViewEntity({
  name: 'exercise_patients',
  expression: `select "exercise"."id" AS "id","exercise"."creation_time" AS "creation_time","exercise"."creation_user" AS "creation_user",
  "exercise"."update_time" AS "update_time","exercise"."update_user" AS "update_user","exercise"."is_active" AS "is_active",
  "exercise"."is_ready" AS "is_ready","exercise"."is_public" AS "is_public","exercise"."name" AS "name","exercise"."type" 
  AS "type","exercise"."youtube_id" AS "youtube_id","exercise"."pdf_file" AS "pdf_file","exercise"."thumbnail_id" AS "thumbnail_id",
  (select count(distinct "PP"."program_id") from (("patient_level" "PL" left join ("level_exercise" "LE" left join "level" "L" on(("LE"."level_id" = "L"."id"))) 
  on(("PL"."level_id" = "L"."id"))) left join "patient_program" "PP" on(("PP"."id" = "PL"."patient_program_id"))) where (("LE"."exercise_id" = "exercise"."id") and 
  ("PP"."status" <> 4))) AS "programs" from "exercise"`,
})
export class ExercisePatientsView {
  @ViewColumn()
  id: number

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
  type: string

  @ViewColumn({ name: 'youtube_id' })
  youtubeId: string

  @ViewColumn({ name: 'pdf_file' })
  pdfFile: number

  @ViewColumn({ name: 'thumbnail_id' })
  thumbnailId: number

  @ViewColumn()
  programs: number
}
