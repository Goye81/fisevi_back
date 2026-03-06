import { myDataSource } from './app-data-source'

export const connectDB = async (): Promise<void> => {
  return new Promise((resolve, reject) => {
    myDataSource
      .initialize()
      .then(() => {
        console.log('Data Source has been initialized')
        resolve()
      })
      .catch((err) => {
        console.error(`Error during Data Source initialization: ${err}`)
        reject(err)
      })
  })
}
