import { Request, Response } from 'express'

import catchAsync from '@/utils/catchAsync'
import { fileService } from '@/modules/general/services'

export const downloadFile = catchAsync(async (req: Request, res: Response) => {
  const fileId = Number(req.params.id)
  const file = await fileService.getFile(fileId)
  res.download(`${file.route}/${file.id}/${file.fileName}`)
})
