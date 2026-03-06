import 'module-alias/register'

import app from './app'
import config from './config/config'
import { connectDB } from './config/db'

const PORT = config.port

const init = async () => {
  try {
    await connectDB()
    app.listen(PORT, () => {
      console.log(`Server is running on ${PORT}`)
    })
  } catch (error) {
    console.error(error)
    process.exit(1)
  }
}

init()
