import { ViewColumn, ViewEntity } from 'typeorm'

@ViewEntity({
  name: 'session_program',
  expression: `
    SELECT
      pp.program_id AS id,
      u.email AS email,
      u.last_name AS last_name,
      u.first_name AS first_name,
      pc.start_time AS start_time,
      ROUND(IFNULL(pc.duration, 0) / 1000) AS duration,
      pl.order AS current_level,
      pc.effort_level_before AS effort_level_before,
      pc.effort_level_after AS effort_level_after,
      pc.best_exercise_name AS best_exercise_name,
      pc.worst_exercise_name AS worst_exercise_name,
      pc.aerobic_exercise_name AS aerobic_exercise_name 
    FROM
      patient_program pp
      JOIN user u ON ( u.id = pp.patient_id )
      JOIN patient_level pl ON ( pl.patient_program_id = pp.id )
      JOIN patient_challenge pc ON ( pc.patient_level_id = pl.id AND pc.effort_level_before > 0)
    ORDER BY
      u.email,
      pc.start_time DESC`,
})
export class SessionProgramView {
  @ViewColumn()
  id: number

  @ViewColumn()
  email: string

  @ViewColumn({ name: 'last_name' })
  lastName: string

  @ViewColumn({ name: 'first_name' })
  firstName: string

  @ViewColumn({ name: 'start_time' })
  date: Date

  @ViewColumn()
  duration: number

  @ViewColumn({ name: 'current_level' })
  level: number

  @ViewColumn({ name: 'effort_level_before' })
  effortLvlBefore: number

  @ViewColumn({ name: 'effort_level_after' })
  effortLvlAfter: number

  @ViewColumn({ name: 'best_exercise_name' })
  bestExercise: string

  @ViewColumn({ name: 'worst_exercise_name' })
  worstExercise: string

  @ViewColumn({ name: 'aerobic_exercise_name' })
  aerobicExercise: string
}
