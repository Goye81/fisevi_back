import Joi from 'joi'
import 'dotenv/config'

const envVarsSchema = Joi.object()
  .keys({
    BASE_URL: Joi.string().required().description('Base url for the api'),
    FRONT_URL: Joi.string().required().description('Base url for the front'),
    NODE_ENV: Joi.string().valid('production', 'development', 'test', 'staging').required(),
    PORT: Joi.number().default(5000),
    //DB vars
    DB_HOST: Joi.string().required().description('Database host string'),
    DB_PORT: Joi.number().required().description('Database port number'),
    DB_USERNAME: Joi.string().required().description('Database username'),
    DB_PASSWORD: Joi.string().required().description('Password for database username'),
    DB_NAME: Joi.string().required().description('Database name'),
    //JST vars
    JWT_SECRET_KEY: Joi.string().required().description('JWT secret key'),
    JWT_ACCESS_EXPIRATION_MINUTES: Joi.number().default(30).description('minutes after which access tokens expire'),
    JWT_REFRESH_EXPIRATION_DAYS: Joi.number().default(30).description('days after which refresh tokens expire'),
    JWT_RESET_PASSWORD_EXPIRATION_HOURS: Joi.number()
      .default(24)
      .description('hours after which reset password token expires'),
    JWT_VERIFY_EMAIL_EXPIRATION_HOURS: Joi.number()
      .default(24)
      .description('hours after which verify email token expires'),
    //EMAIL vars
    EMAIL_DOMAIN: Joi.string().required().description('The domain which will send the emails'),
    EMAIL_API_KEY: Joi.string().required().description('Mandrill API key'),
    EMAIL_FROM: Joi.string().required().description('The email address which will send the emails'),
    EMAIL_NAME: Joi.string().required().description('The name which will send the emails'),
    //UPLOAD paths
    PDF_PATH: Joi.string().required().description('The path where the uploads will be saved'),
    THUMBNAIL_PATH: Joi.string().required().description('The path where the thumbnails will be saved'),
    //CRON vars
    CRON_JOB_SCHEDULE: Joi.string().required().description('Cron job string'),
  })
  .unknown()

const { value: envVars, error } = envVarsSchema.prefs({ errors: { label: 'key' } }).validate(process.env)

if (error) {
  throw new Error(`Config validation error: ${error.message}`)
}

const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  frontUrl: envVars.FRONT_URL,
  baseUrl: envVars.BASE_URL,
  db: {
    host: envVars.DB_HOST,
    port: envVars.DB_PORT,
    username: envVars.DB_USERNAME,
    password: envVars.DB_PASSWORD,
    name: envVars.DB_NAME,
  },
  jwt: {
    secret: envVars.JWT_SECRET_KEY,
    accessExpirationMinutes: envVars.JWT_ACCESS_EXPIRATION_MINUTES,
    refreshExpirationDays: envVars.JWT_REFRESH_EXPIRATION_DAYS,
    resetPasswordExpirationHours: envVars.JWT_RESET_PASSWORD_EXPIRATION_HOURS,
    verifyEmailExpirationHours: envVars.JWT_VERIFY_EMAIL_EXPIRATION_HOURS,
  },
  email: {
    domain: envVars.EMAIL_DOMAIN,
    apiKey: envVars.EMAIL_API_KEY,
    from: envVars.EMAIL_FROM,
    name: envVars.EMAIL_NAME,
  },
  upload: {
    pdfPath: envVars.PDF_PATH,
    thumbnailPath: envVars.THUMBNAIL_PATH,
  },
  cron: {
    schedule: envVars.CRON_JOB_SCHEDULE,
  },
}

export default config
