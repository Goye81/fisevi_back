import { ApiError } from '@/utils/error'
import httpStatus from 'http-status'
import { i18next } from '@/utils/i18n'
import { fileService } from '@/modules/general/services'
import { myDataSource } from '@/config/app-data-source'
import { Advice } from '@/modules/advice/entities/advice.entity'
import { AdvicesFile } from '@/modules/advice/types/advice'
import { File } from '@/modules/general/entities'
import { Question, QuestionAnswer } from '@/modules/advice/entities'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const updateAdviceFiles = async (body: AdvicesFile, files: any) => {
  if (files === undefined) throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.file-not-found'))

  const model: Advice | { activityFileId?: number; nutritionFileId?: number } = (
    await myDataSource.getRepository(Advice).find()
  )[0] || { activityFileId: undefined, nutritionFileId: undefined }

  let nutrition_file = { id: model?.nutritionFileId }
  let activity_file = { id: model?.activityFileId }

  if (files.nutritionFile && files.nutritionFile.length) {
    nutrition_file = model.nutritionFileId
      ? await fileService.updateFile(model.nutritionFileId, files.nutritionFile[0])
      : await fileService.createPDF(files.nutritionFile[0] as Express.Multer.File)
  }

  if (files.activityFile && files.activityFile.length) {
    activity_file = model.activityFileId
      ? await fileService.updateFile(model.activityFileId, files.activityFile[0])
      : await fileService.createPDF(files.activityFile[0] as Express.Multer.File)
  }

  if (!nutrition_file.id || !activity_file.id) {
    if (nutrition_file.id) await fileService.removeFile(nutrition_file.id)
    if (activity_file.id) await fileService.removeFile(activity_file.id)
    throw new ApiError(httpStatus.BAD_REQUEST, i18next.t('errors.file-not-created'))
  }

  return await myDataSource.getRepository(Advice).save({
    id: 1,
    activityFileId: activity_file.id,
    nutritionFileId: nutrition_file.id,
  })
}

export const getGeneralAdviceColumn = async () => {
  const data: Advice | { activityFileId: number; nutritionFileId: number } = (
    await myDataSource.getRepository(Advice).find()
  )[0] || { activityFileId: 0, nutritionFileId: 0 }
  let activityFileName = ''
  let nutritionFileName = ''
  if (data.activityFileId) {
    const file = await myDataSource.getRepository(File).findOne({ where: { id: data.activityFileId } })
    if (file) activityFileName = file.fileName
  }
  if (data.nutritionFileId) {
    const file = await myDataSource.getRepository(File).findOne({ where: { id: data.nutritionFileId } })
    if (file) nutritionFileName = file.fileName
  }
  return {
    activityFileId: data.activityFileId,
    nutritionFileId: data.nutritionFileId,
    activityFileName,
    nutritionFileName,
  }
}

export const getQuizData = async () => {
  const questions = await myDataSource.getRepository(Question).find()

  return await Promise.all(
    questions.map(async (question) => {
      const newQuestionObj = question as Partial<Question>
      const answers = await myDataSource.getRepository(QuestionAnswer).find({ where: { questionId: question.id } })

      delete newQuestionObj.id

      return {
        ...newQuestionObj,
        answers: answers.map((answer) => ({ id: answer.id, text: answer.text })),
      }
    })
  )
}

export const getAnswerResult = async (answerId: number) => {
  // TODO: return medals earned (table medal and sort by column order)
  return [
    await myDataSource.getRepository(QuestionAnswer).exist({ where: { id: answerId, isCorrect: 1 } }),
    [], // <- medal list [{id, name, description, code}]
  ]
}
