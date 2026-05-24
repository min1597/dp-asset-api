import { Body, Controller, Get, Headers, Post } from '@nestjs/common'
import { IsString, MaxLength, MinLength } from 'class-validator'
import { Public } from 'src/resource/plugin/public.decorator'
import { AuthService } from 'src/service/auth.service'

class AuthBody {
  @IsString()
  @MaxLength(64)
  loginId: string

  @IsString()
  @MinLength(4)
  @MaxLength(128)
  password: string
}

class SetupBody extends AuthBody {
  @IsString()
  @MaxLength(120)
  name: string

  @IsString()
  @MaxLength(120)
  department: string

  @IsString()
  @MaxLength(120)
  title: string
}

@Controller('v0/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Get('status')
  getStatus(@Headers('authorization') authorization?: string) {
    const token = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : authorization?.trim()
    return this.authService.getStatus(token)
  }

  @Public()
  @Post('setup')
  setup(@Body() body: SetupBody) {
    return this.authService.setup(body)
  }

  @Public()
  @Post('login')
  login(@Body() body: AuthBody) {
    return this.authService.login(body.loginId, body.password)
  }

  @Post('logout')
  logout(@Headers('authorization') authorization?: string) {
    const token = authorization?.startsWith('Bearer ') ? authorization.slice(7).trim() : authorization?.trim()
    return this.authService.logout(token)
  }
}
