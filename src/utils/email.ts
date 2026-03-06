import Pug from 'pug'
import fs from 'fs'
import path from 'path'
import Nodemailer from 'nodemailer'
import MandrillTransport from 'mandrill-nodemailer-transport'
import httpStatus from 'http-status'

import config from '@/config/config'
import { ApiError } from './error'
import { i18next } from '@/utils/i18n'

import type { IUser } from '@/modules/user/types/user'

const transport = Nodemailer.createTransport(
  new MandrillTransport({
    apiKey: config.email.apiKey,
  })
)

const compileTemplate = (filename: string): Pug.compileTemplate => {
  const templateFilePath = path.join(__dirname, `../assets/templates/${filename}.pug`)
  const emailTemplateSource = fs.readFileSync(templateFilePath, 'utf8')
  return Pug.compile(emailTemplateSource, { filename: templateFilePath })
}

const sendEmail = async (to: string | string[], subject: string, html: string): Promise<void> => {
  return new Promise(async (resolve, reject) => {
    try {
      await transport.sendMail({
        from: {
          name: config.email.name,
          address: config.email.from,
        },
        to,
        subject,
        html,
      })
      resolve()
    } catch (error) {
      reject(error)
    }
  })
}

export const sendRegistrationEmail = async (user: IUser, completeToken: string) => {
  try {
    const template = compileTemplate('registration')
    const link = `${config.frontUrl}/complete-profile/${encodeURIComponent(completeToken.replace(/\./g, '%2E'))}`
    await sendEmail(
      user.email,
      i18next.t('email.registration-subject'),
      template({ user, link, frontUrl: config.frontUrl, domain: config.email.domain })
    )
  } catch (error) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, i18next.t('errors.email-not-sent'), true, error)
  }
}

export const sendResetPasswordEmail = async (user: IUser, token: string) => {
  try {
    const template = compileTemplate('reset-password')
    await sendEmail(
      user.email,
      i18next.t('email.reset-password-subject'),
      template({
        name: user.firstName,
        token: encodeURIComponent(token.replace(/\./g, '%2E')),
      })
    )
  } catch (error) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, i18next.t('errors.email-not-sent'), true, error)
  }
}

export const sendProgramStartedEmail = async (
  patient: IUser,
  professional: IUser,
  programName: string,
  programStartDate: Date
) => {
  try {
    const template = compileTemplate('program-started')
    await sendEmail(
      professional.email,
      i18next.t('email.program-started-subject', { patientName: patient.firstName }),
      template({
        name: professional.firstName,
        patient,
        programName,
        programStartDate,
        domain: config.email.domain,
        link: config.frontUrl,
      })
    )
  } catch (error) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, i18next.t('errors.email-not-sent'), true, error)
  }
}
