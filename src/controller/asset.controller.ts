import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common'
import { IsEnum, IsObject, IsOptional, IsString, MaxLength } from 'class-validator'
import { AssetCategory } from 'src/resource/database/entity/asset.entity'
import { AssetService } from 'src/service/asset.service'

class CreateAssetBody {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  serialNumber?: string

  @IsString()
  @MaxLength(160)
  name: string

  @IsEnum(AssetCategory)
  category: AssetCategory

  @IsString()
  @MaxLength(160)
  location: string

  @IsString()
  primaryManagerId: string

  @IsOptional()
  @IsString()
  secondaryManagerId?: string | null

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>

  @IsOptional()
  @IsString()
  notes?: string | null
}

class UpdateAssetBody {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  serialNumber?: string

  @IsOptional()
  @IsString()
  @MaxLength(160)
  name?: string

  @IsOptional()
  @IsEnum(AssetCategory)
  category?: AssetCategory

  @IsOptional()
  @IsString()
  @MaxLength(160)
  location?: string

  @IsOptional()
  @IsString()
  primaryManagerId?: string

  @IsOptional()
  @IsString()
  secondaryManagerId?: string | null

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>

  @IsOptional()
  @IsString()
  notes?: string | null
}

class DisposeAssetBody {
  @IsOptional()
  @IsString()
  disposeReason?: string
}

@Controller('v0/assets')
export class AssetController {
  constructor(private readonly assetService: AssetService) {}

  @Get()
  listAssets(
    @Query('query') query?: string,
    @Query('category') category?: AssetCategory,
    @Query('status') status?: string,
    @Query('location') location?: string
  ) {
    return this.assetService.list({ query, category, status, location })
  }

  @Get('lookup')
  lookupAsset(@Query('code') code: string) {
    return this.assetService.lookup(code)
  }

  @Get(':id')
  getAsset(@Param('id') id: string) {
    return this.assetService.getById(id)
  }

  @Post()
  createAsset(@Body() body: CreateAssetBody) {
    return this.assetService.create(body)
  }

  @Patch(':id')
  updateAsset(@Param('id') id: string, @Body() body: UpdateAssetBody) {
    return this.assetService.update(id, body)
  }

  @Post(':id/dispose')
  disposeAsset(@Param('id') id: string, @Body() body: DisposeAssetBody) {
    return this.assetService.dispose(id, body.disposeReason ?? null)
  }
}
