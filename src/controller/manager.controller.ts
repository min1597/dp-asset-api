import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator'
import { ManagerService } from 'src/service/manager.service'

class CreateManagerBody {
  @IsString()
  @MaxLength(120)
  name: string

  @IsString()
  @MaxLength(120)
  department: string

  @IsString()
  @MaxLength(120)
  title: string

  @IsOptional()
  @IsBoolean()
  isActive?: boolean

  @IsOptional()
  @IsString()
  @MaxLength(64)
  loginId?: string | null

  @IsOptional()
  @IsString()
  @MaxLength(128)
  password?: string | null
}

class UpdateManagerBody {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string

  @IsOptional()
  @IsString()
  @MaxLength(120)
  department?: string

  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string

  @IsOptional()
  @IsBoolean()
  isActive?: boolean

  @IsOptional()
  @IsString()
  @MaxLength(64)
  loginId?: string | null

  @IsOptional()
  @IsString()
  @MaxLength(128)
  password?: string | null
}

@Controller('v0/managers')
export class ManagerController {
  constructor(private readonly managerService: ManagerService) {}

  @Get()
  listManagers(@Query('query') query?: string) {
    return this.managerService.list(query)
  }

  @Get(':id')
  getManager(@Param('id') id: string) {
    return this.managerService.getById(id)
  }

  @Post()
  createManager(@Body() body: CreateManagerBody) {
    return this.managerService.create(body)
  }

  @Patch(':id')
  updateManager(@Param('id') id: string, @Body() body: UpdateManagerBody) {
    return this.managerService.update(id, body)
  }
}
