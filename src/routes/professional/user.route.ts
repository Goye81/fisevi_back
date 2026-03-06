import express from 'express'

import {
  userController,
  patientProgramController,
  patientSomatometryController,
  patientChallengeController,
} from '@/modules/user/controllers'
import { userValidation, patientProgramValidation, patientSomatometryValidation } from '@/modules/user/validations'
import { validate, authMiddleware } from '@/modules/auth/middlewares'
import multer from '@/config/multer'

const router = express.Router()

//SOMATOMETRIES
router
  .route('/:patientId([0-9]+)/somatometry')
  .post(
    authMiddleware.auth('pro', 'adm'),
    validate(patientSomatometryValidation.newPatientSomatometrySchema),
    patientSomatometryController.createPatientSomatometry
  )
  .get(authMiddleware.auth('pro', 'adm'), patientSomatometryController.getPatientSomatometries)

//PATIENT PROGRAMS
router
  .route('/:patientId([0-9]+)/assign-program/:programId([0-9]+)')
  .post(
    authMiddleware.auth('pro', 'adm'),
    validate(patientProgramValidation.assignProgram),
    patientProgramController.assignProgram
  )

router
  .route('/patient-program/:patientProgramId([0-9]+)/progress')
  .get(patientProgramController.getAssignedProgramProgress)
router
  .route('/patient-program/:patientProgramId([0-9]+)')
  .delete(authMiddleware.auth('pro', 'adm'), patientProgramController.disablePatientProgram)

router
  .route('/:patientId([0-9]+)/assigned-programs')
  .get(authMiddleware.auth('pro', 'adm'), patientProgramController.getAssignedPrograms)

//PATIENT CHALLENGES
router
  .route('/:patientId([0-9]+)/patient-program/:patientProgramId([0-9]+)/challenges')
  .get(authMiddleware.auth('pro', 'adm'), patientChallengeController.getPatientChallenges)

router
  .route('/:patientId([0-9]+)/challenges/:sessionId([0-9]+)')
  .get(authMiddleware.auth('pro', 'adm'), patientChallengeController.getPatientChallenge)

//PATIENT
router
  .route('/patient')
  .get(authMiddleware.auth('pro', 'adm'), userController.getPatients)
  .post(authMiddleware.auth('pro', 'adm'), validate(userValidation.createPatient), userController.createPatient)

//TODO: quitar patient a esta ruta, tambien los profesionales pueden usarla
router
  .route('/patient/:userId([0-9]+)/resend-confirmation-email')
  .post(authMiddleware.auth('pro', 'adm'), userController.resendConfirmationEmail)

router
  .route('/patient/:patientId([0-9]+)')
  .get(authMiddleware.auth('pro', 'adm'), userController.getPatient)
  .put(authMiddleware.auth('pro', 'adm'), validate(userValidation.createPatient), userController.updatePatient)
  .delete(authMiddleware.auth('pro', 'adm'), userController.deletePatient)

//PROFESSIONAL
router
  .route('/professional')
  .get(authMiddleware.auth('adm'), userController.getProfessionals)
  .post(authMiddleware.auth('adm'), validate(userValidation.createProfessional), userController.createProfessional)

router
  .route('/professional/:professionalId([0-9]+)')
  .get(authMiddleware.auth('adm'), userController.getProfessional)
  .put(authMiddleware.auth('adm'), validate(userValidation.createProfessional), userController.updateProfessional)
  .delete(authMiddleware.auth('adm'), userController.deleteProfessional)

//UPDATE HOSPITAL
router
  .route('/update-patient-hospital/:patientId([0-9]+)')
  .put(authMiddleware.auth('pro', 'adm'), userController.updatePatientHospital)

//UPDATE ADVICES
router.route('/patient-advices/:patientId([0-9]+)').put(
  authMiddleware.auth('pro', 'adm'),
  multer.fields([
    { name: 'activityFile', maxCount: 1 },
    { name: 'nutritionFile', maxCount: 1 },
  ]),
  userController.updatePatientAdvices
)

export default router
