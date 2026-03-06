import express from 'express'
import cors from 'cors'
import passport from 'passport'
import path from 'path'
import cron from 'node-cron'

import { error404Handler, errorConverter, errorHandler, multerErrorHandler } from './utils/error'
import { morgan } from './utils/logger'
import routes from './routes'
import { i18next, i18nextHandle } from './utils/i18n'
import { authMiddleware } from './modules/auth/middlewares'
import config from './config/config'
import cronTasks from './utils/cronTasks'

const app = express()

app.use(i18nextHandle(i18next))
app.use(cors())
app.use(express.urlencoded({ extended: true }))
app.use(express.json())
app.use(morgan.errorHandler)
app.use(morgan.successHandler)

//jwt authentication
app.use(passport.initialize())
passport.use('jwt', authMiddleware.jwtStrategy)

app.use('/static', express.static(path.join(__dirname, 'assets/img')))
app.use('/api', routes)

// Error handlers
app.use(error404Handler)
app.use(multerErrorHandler)
app.use(errorConverter)
app.use(errorHandler)

// Cron jobs
cron.schedule(config.cron.schedule, () => {
  cronTasks()
})

export default app
