import { BadRequestException, ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { ValidationError } from 'class-validator'
import * as dotenv from 'dotenv'
import * as Express from 'express'
import { AppModule } from './module/app.module'

dotenv.config()

const parseValidationError = (error: ValidationError): string[] => {
  return Array.from(
    new Set([
      ...Object.values(error.constraints ?? {}),
      ...error.children.flatMap((child) => parseValidationError(child))
    ])
  )
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: { origin: '*', allowedHeaders: '*' } })

  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true
  })

  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    exceptionFactory: (errors: ValidationError[]) => new BadRequestException(
      Array.from(new Set(errors.flatMap((error) => parseValidationError(error)))).join(',')
    )
  }))

  app.use(Express.json({ limit: '5mb' }))
  app.use(Express.urlencoded({ limit: '5mb', extended: true }))

  await app.listen(process.env.BIND_PORT ? Number(process.env.BIND_PORT) : 4100)
}

bootstrap()
