import { DataSource, DataSourceOptions } from 'typeorm'
import { typeOrmConfig } from '../config/typeorm.config'

let client: DataSource | null = null

export function getDatabaseClient() {
  if (!client) throw new Error('Database is not initialized.')
  return client
}

export async function connectDatabase() {
  client = await new DataSource(typeOrmConfig as DataSourceOptions).initialize()
  return client
}
