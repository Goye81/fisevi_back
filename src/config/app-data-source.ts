import { DataSource } from 'typeorm'
import config from './config'

export const myDataSource = new DataSource({
  type: 'mariadb',
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.name,
  entities: ['dist/**/*.entity{.ts,.js}'],
})
