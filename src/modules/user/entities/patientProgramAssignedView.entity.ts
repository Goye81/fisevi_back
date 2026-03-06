import { ViewEntity, ViewColumn } from 'typeorm'

@ViewEntity({
  name: 'patient_program_assigned',
  expression: `
    SELECT
        U.user_id AS user_id,
        U.id AS id,
        U.first_name AS first_name,
        U.last_name AS last_name,
        U.email AS email,
        H.name AS hospital_name,
        H.province AS hospital_province,
        (
            SELECT count(patient_program.patient_id)
            FROM patient_program
            WHERE patient_program.status <> 4
            AND patient_program.patient_id = U.id) AS count_programs,
        IF(PP.STATUS = 0 OR PP.STATUS = 1, 1, 0)   AS program_on_progress,
        IFNULL(PP.current_level, 0) AS current_level,
        IFNULL((SELECT count(L.id) FROM level L WHERE L.program_id = PP.program_id ), 0) AS total_levels,
        PP.status,
        PP.program_id
    FROM user U
    LEFT JOIN hospital H ON (U.hospital_id = H.id)
    JOIN patient_program PP ON (
        PP.patient_id = U.id
        AND ( 
            (PP.status = 0 OR PP.status = 1)OR 
            ( PP.STATUS = 2 AND PP.completion_date > DATE( NOW() - INTERVAL 3 MONTH ))
        )
    )
    WHERE U.type = 'pat'`,
})
export class PatientProgramAssignedView {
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

  @ViewColumn({ name: 'status' })
  status: number

  @ViewColumn({ name: 'program_id' })
  programId: number
}
