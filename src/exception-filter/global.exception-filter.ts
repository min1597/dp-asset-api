import { ArgumentsHost, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common'
import { Response } from 'express'

export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>()
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR
    const message = exception instanceof HttpException
      ? exception.message
      : (exception instanceof Error ? exception.message : 'Unexpected server error.')

    return response.status(status).json({
      success: false,
      data: null,
      error: message
    })
  }
}
