import fs from 'fs'

export const exists = async (path: string) => {
  try {
    await fs.promises.access(path)
    return true
  } catch (error) {
    return false
  }
}

export const removeFiles = (path: string): Promise<void> => {
  return new Promise(async (resolve, reject) => {
    try {
      if (await exists(path)) {
        fs.readdirSync(path).forEach((file) => {
          const curPath = `${path}/${file}`
          fs.unlinkSync(curPath)
        })
        fs.rmdirSync(path)
      }
      resolve()
    } catch (e) {
      reject(e)
    }
  })
}
