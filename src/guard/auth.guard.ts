import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { Request } from 'express'
import { IS_PUBLIC_KEY } from 'src/resource/plugin/public.decorator'
import { AuthService } from 'src/service/auth.service'

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService
  ) {}

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass()
    ])
    if (isPublic) return true

    const request = context.switchToHttp().getRequest<Request>()
    const token = this.extractToken(request)
    const user = this.authService.getUserFromToken(token)

    if (!user) throw new UnauthorizedException('Authentication required.')

    request.authUser = user
    return true
  }

  private extractToken(request: Request) {
    const authorization = request.headers.authorization
    if (!authorization) return null

    if (authorization.startsWith('Bearer ')) {
      return authorization.slice(7).trim()
    }

    return authorization.trim()
  }
}
