import { Controller, Get } from '@nestjs/common'
import gitManager from 'git-rev-sync'
import { Public } from 'src/resource/plugin/public.decorator'

@Controller()
export class AppController {
  @Public()
  @Get('/')
  getHealth() {
    return {
      service: 'asset-management-api',
      version: gitManager.short()
    }
  }
}
