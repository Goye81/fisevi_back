import express, { Router } from 'express'

//Pro
import programRoute from './professional/program.route'
import exerciseRoute from './professional/exercise.route'
import levelRoute from './professional/level.route'
import hospitalRoute from './professional/hospital.route'
import userRoute from './professional/user.route'
import adviceRoute from './professional/advice.route'
import adviceRoutePublic from './advice.route'
//Pat
import assignedProgramsRoute from './patient/assignedPrograms.route'
import sessionRoute from './patient/session.route'
import ratingRoute from './patient/rating.route'
//Common
import authRoute from './auth.route'
import fileRoute from './file.route'
import commonUserRoute from './users.route'

const router = express.Router()

interface IRoute {
  path: string
  route: Router
}

const defaultIRoute: IRoute[] = [
  {
    path: 'auth',
    route: authRoute,
  },
  {
    path: 'files',
    route: fileRoute,
  },
  {
    path: 'users',
    route: commonUserRoute,
  },
  {
    path: 'advices',
    route: adviceRoutePublic,
  },
]

const patientIRoute: IRoute[] = [
  {
    path: 'assigned-programs',
    route: assignedProgramsRoute,
  },
  {
    path: 'level',
    route: sessionRoute,
  },
  {
    path: 'session',
    route: ratingRoute,
  },
]

const professionalIRoute: IRoute[] = [
  {
    path: 'users',
    route: userRoute,
  },
  {
    path: 'programs',
    route: programRoute,
  },
  {
    path: 'exercises',
    route: exerciseRoute,
  },
  {
    path: 'levels',
    route: levelRoute,
  },
  {
    path: 'hospitals',
    route: hospitalRoute,
  },
  {
    path: 'advices',
    route: adviceRoute,
  },
]

defaultIRoute.forEach((route) => {
  router.use(`/${route.path}`, route.route)
})

patientIRoute.forEach((route) => {
  router.use(`/patient/${route.path}`, route.route)
})

professionalIRoute.forEach((route) => {
  router.use(`/professional/${route.path}`, route.route)
})

export default router
