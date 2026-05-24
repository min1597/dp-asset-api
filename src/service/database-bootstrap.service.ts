import { Injectable, OnModuleInit } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import { Asset } from 'src/resource/database/entity/asset.entity'
import { Manager } from 'src/resource/database/entity/manager.entity'
import { Repository } from 'typeorm'

@Injectable()
export class DatabaseBootstrapService implements OnModuleInit {
  constructor(
    @InjectRepository(Manager)
    private readonly managerRepository: Repository<Manager>,
    @InjectRepository(Asset)
    private readonly assetRepository: Repository<Asset>
  ) {}

  async onModuleInit() {
    const managerCount = await this.managerRepository.count()
    const assetCount = await this.assetRepository.count()
    if (managerCount > 0 || assetCount > 0) return

    const storePath = join(process.cwd(), 'data', 'asset-management.json')
    if (!existsSync(storePath)) return

    const raw = JSON.parse(readFileSync(storePath, 'utf8')) as {
      managers?: Array<any>
      assets?: Array<any>
    }

    const managers = (raw.managers ?? []).map((manager) => this.managerRepository.create({
      id: manager.id,
      name: manager.name,
      department: manager.department,
      title: manager.title,
      isActive: manager.isActive,
      loginId: manager.loginId ?? null,
      passwordHash: manager.passwordHash ?? null,
      passwordSalt: manager.passwordSalt ?? null,
      createdAt: manager.createdAt ? new Date(manager.createdAt) : undefined,
      updatedAt: manager.updatedAt ? new Date(manager.updatedAt) : undefined
    }))

    if (managers.length > 0) {
      await this.managerRepository.save(managers)
    }

    for (const item of raw.assets ?? []) {
      const primaryManager = await this.managerRepository.findOne({ where: { id: item.primaryManagerId } })
      const secondaryManager = item.secondaryManagerId
        ? await this.managerRepository.findOne({ where: { id: item.secondaryManagerId } })
        : null

      if (!primaryManager) continue

      const asset = this.assetRepository.create({
        id: item.id,
        serialNumber: item.serialNumber,
        name: item.name,
        category: item.category,
        status: item.status,
        location: item.location,
        metadata: item.metadata ?? {},
        notes: item.notes ?? null,
        disposedAt: item.disposedAt ? new Date(item.disposedAt) : null,
        disposeReason: item.disposeReason ?? null,
        primaryManager,
        secondaryManager,
        createdAt: item.createdAt ? new Date(item.createdAt) : undefined,
        updatedAt: item.updatedAt ? new Date(item.updatedAt) : undefined
      })

      await this.assetRepository.save(asset)
    }
  }
}
