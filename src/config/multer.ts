import { Request } from 'express'
import multer from 'multer'

import type { FileFilterCallback } from 'multer'

const changeOriginalName = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8')
  cb(null, true)
}
export default multer({
  fileFilter: changeOriginalName,
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 * 5 },
})
