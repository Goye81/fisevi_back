import fs from 'fs'
import fsPromises from 'fs/promises'
import { getYear, getMonth, getDate } from 'date-fns'
import httpStatus from 'http-status'

import { myDataSource } from '@/config/app-data-source'
import { File } from '../entities'
import { ApiError } from '@/utils/error'
import { i18next } from '@/utils/i18n'
import config from '@/config/config'
import { exists } from '@/utils/file'

export const createFile = async (file: Express.Multer.File, type: string, path: string) => {
  const data = await myDataSource.getRepository(File).save({
    type,
    fileName: file.originalname,
    route: path,
  })
  try {
    await fsPromises.mkdir(`${path}/${data.id}`, { recursive: true })
    fs.writeFileSync(`${path}/${data.id}/${file.originalname}`, file.buffer)
    return data
  } catch (error) {
    removeFile(data.id)
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, i18next.t('errors.file-not-created'))
  }
}

export const removeFile = async (id: number) => {
  const file = await myDataSource.getRepository(File).findOne({ where: { id } })
  if (file) {
    if (await exists(`${file.route}/${file.id}/${file.fileName}`)) {
      fs.unlinkSync(`${file.route}/${file.id}/${file.fileName}`)
    }
    await myDataSource.getRepository(File).delete({ id })
  }
}

export const createImage = async (image: Express.Multer.File) => {
  const date = new Date()
  const path = `${config.upload.thumbnailPath}/${getYear(date)}/${getMonth(date) + 1}/${getDate(date)}`
  return await createFile(image, 'image', path)
}

export const createPDF = async (pdf: Express.Multer.File) => {
  const date = new Date()
  const path = `${config.upload.pdfPath}/${getYear(date)}/${getMonth(date) + 1}/${getDate(date)}`
  return await createFile(pdf, 'pdf', path)
}

export const updateFile = async (id: number | null, newFile: Express.Multer.File) => {
  if (!id) {
    return await createPDF(newFile)
  }
  let result = null
  const file = await getFile(id)
  if (await exists(`${file.route}/${file.id}/${file.fileName}`)) {
    fs.unlinkSync(`${file.route}/${file.id}/${file.fileName}`)
    fs.writeFileSync(`${file.route}/${file.id}/${newFile.originalname}`, newFile.buffer)
    result = await myDataSource.getRepository(File).save({ id, fileName: newFile.originalname })
  } else {
    removeFile(id)
    result = await createImage(newFile)
  }

  return Object.assign(file, result)
}

export const copyFile = async (id: number) => {
  const file = await getFile(id)
  const date = new Date()
  const path = `${config.upload.pdfPath}/${getYear(date)}/${getMonth(date) + 1}/${getDate(date)}`
  const newFile = await myDataSource.getRepository(File).save({
    type: file.type,
    fileName: file.fileName,
    route: path,
  })
  try {
    await fsPromises.mkdir(`${path}/${newFile.id}`, { recursive: true })
    fs.copyFileSync(`${file.route}/${file.id}/${file.fileName}`, `${path}/${newFile.id}/${file.fileName}`)
    return newFile
  } catch (error) {
    removeFile(newFile.id)
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, i18next.t('errors.file-not-created'))
  }
}

export const getFile = async (id: number) => {
  const file = await myDataSource.getRepository(File).findOne({ where: { id } })
  if (!file) {
    throw new ApiError(httpStatus.NOT_FOUND, i18next.t('errors.file-not-found'))
  }
  return file
}
