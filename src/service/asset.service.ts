import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { FindOptionsWhere, ILike, Like, Repository } from 'typeorm'
import { Asset, AssetCategory, AssetStatus } from 'src/resource/database/entity/asset.entity'
import { Manager } from 'src/resource/database/entity/manager.entity'

type AssetFilters = {
  query?: string
  category?: AssetCategory
  status?: string
  location?: string
}

type CreateAssetPayload = {
  serialNumber?: string
  name: string
  category: AssetCategory
  location: string
  primaryManagerId: string
  secondaryManagerId?: string | null
  metadata?: Record<string, unknown>
  notes?: string | null
}

type UpdateAssetPayload = Partial<CreateAssetPayload>

@Injectable()
export class AssetService {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>,
    @InjectRepository(Manager)
    private readonly managerRepository: Repository<Manager>
  ) {}

  async list(filters: AssetFilters) {
    const baseWhere: FindOptionsWhere<Asset> = {}
    const where: FindOptionsWhere<Asset>[] = []
    const query = filters.query?.trim()

    if (filters.category) baseWhere.category = filters.category
    if (filters.status && Object.values(AssetStatus).includes(filters.status as AssetStatus)) {
      baseWhere.status = filters.status as AssetStatus
    }
    if (filters.location?.trim()) baseWhere.location = ILike(`%${filters.location.trim()}%`)

    if (query) {
      if (this.isUuid(query)) {
        where.push({ ...baseWhere, id: query })
      }
      where.push({ ...baseWhere, serialNumber: ILike(`%${query}%`) })
      where.push({ ...baseWhere, name: ILike(`%${query}%`) })
      where.push({ ...baseWhere, location: ILike(`%${query}%`) })
    }

    return await this.assetRepository.find({
      where: where.length > 0 ? where : baseWhere,
      order: { updatedAt: 'DESC' }
    })
  }

  async getById(id: string) {
    const asset = await this.assetRepository.findOne({ where: { id } })
    if (!asset) throw new NotFoundException('Asset not found.')
    return asset
  }

  async lookup(code: string) {
    const normalizedCode = code.trim()
    if (!normalizedCode) throw new BadRequestException('Lookup code is required.')

    const where: FindOptionsWhere<Asset>[] = [{ serialNumber: normalizedCode }]
    if (this.isUuid(normalizedCode)) {
      where.unshift({ id: normalizedCode })
    }

    const asset = await this.assetRepository.findOne({ where })
    if (!asset) throw new NotFoundException('Matching asset not found.')
    return asset
  }

  async create(payload: CreateAssetPayload) {
    const serialNumber = payload.serialNumber?.trim() || await this.generateSerialNumber(payload.category)
    const duplicated = await this.assetRepository.findOne({ where: { serialNumber } })
    if (duplicated) throw new BadRequestException('Serial number already exists.')

    const asset = this.assetRepository.create({
      serialNumber,
      name: payload.name.trim(),
      category: payload.category,
      status: AssetStatus.ACTIVE,
      location: payload.location.trim(),
      metadata: payload.metadata ?? {},
      notes: payload.notes?.trim() || null,
      disposedAt: null,
      disposeReason: null,
      primaryManager: await this.requireManager(payload.primaryManagerId, 'Primary manager not found.'),
      secondaryManager: payload.secondaryManagerId
        ? await this.requireManager(payload.secondaryManagerId, 'Secondary manager not found.')
        : null
    })

    return await this.assetRepository.save(asset)
  }

  async update(id: string, payload: UpdateAssetPayload) {
    const asset = await this.getById(id)

    if (payload.serialNumber !== undefined) {
      const serialNumber = payload.serialNumber.trim()
      const duplicated = await this.assetRepository.findOne({ where: { serialNumber } })
      if (duplicated && duplicated.id !== id) throw new BadRequestException('Serial number already exists.')
      asset.serialNumber = serialNumber
    }

    if (payload.name !== undefined) asset.name = payload.name.trim()
    if (payload.category !== undefined) asset.category = payload.category
    if (payload.location !== undefined) asset.location = payload.location.trim()
    if (payload.metadata !== undefined) asset.metadata = payload.metadata
    if (payload.notes !== undefined) asset.notes = payload.notes?.trim() || null
    if (payload.primaryManagerId !== undefined) {
      asset.primaryManager = await this.requireManager(payload.primaryManagerId, 'Primary manager not found.')
    }
    if (payload.secondaryManagerId !== undefined) {
      asset.secondaryManager = payload.secondaryManagerId
        ? await this.requireManager(payload.secondaryManagerId, 'Secondary manager not found.')
        : null
    }

    return await this.assetRepository.save(asset)
  }

  async dispose(id: string, disposeReason: string | null) {
    const asset = await this.getById(id)
    asset.status = AssetStatus.DISPOSED
    asset.disposedAt = new Date()
    asset.disposeReason = disposeReason?.trim() || null

    return await this.assetRepository.save(asset)
  }

  private async requireManager(id: string, message: string) {
    const manager = await this.managerRepository.findOne({ where: { id } })
    if (!manager) throw new NotFoundException(message)
    return manager
  }

  private isUuid(value: string) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  }

  private async generateSerialNumber(category: AssetCategory) {
    const categoryDigit = this.getCategoryDigit(category)
    const prefix = `DA-${categoryDigit}`
    const latestAsset = await this.assetRepository.findOne({
      where: { serialNumber: Like(`${prefix}%`) },
      order: { serialNumber: 'DESC' }
    })

    const latestSequence = latestAsset ? Number(latestAsset.serialNumber.slice(prefix.length)) : 0
    const nextSequence = Number.isFinite(latestSequence) ? latestSequence + 1 : 1

    return `${prefix}${String(nextSequence).padStart(5, '0')}`
  }

  private getCategoryDigit(category: AssetCategory) {
    switch (category) {
      case AssetCategory.SERVER:
        return '1'
      case AssetCategory.NETWORK:
        return '2'
      case AssetCategory.PARTS:
        return '3'
      case AssetCategory.OTHER:
        return '4'
      default:
        throw new BadRequestException('Unsupported asset category.')
    }
  }
}
