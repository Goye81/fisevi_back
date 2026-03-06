import { updatePatientProgramByCronTask } from '@/modules/user/services/patientProgram.service'

export default async () => {
  await updatePatientProgramByCronTask()
}
