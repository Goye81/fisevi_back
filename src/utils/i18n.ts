import i18next from 'i18next'
import Backend from 'i18next-fs-backend'
import i18nextMiddleware from 'i18next-http-middleware'

import { join } from 'path'
import { readdirSync, lstatSync } from 'fs'

const localesFolder = join(__dirname, '../locales')

const i18nextHandle = i18nextMiddleware.handle

i18next
  .use(i18nextMiddleware.LanguageDetector)
  .use(Backend)
  .init({
    initImmediate: false,
    fallbackLng: 'es',
    preload: readdirSync(localesFolder).filter((fileName) => {
      const joinedPath = join(localesFolder, fileName)
      return lstatSync(joinedPath).isDirectory()
    }),
    backend: {
      loadPath: join(localesFolder, '{{lng}}/{{ns}}.json'),
    },
  })

export { i18next, i18nextHandle }
