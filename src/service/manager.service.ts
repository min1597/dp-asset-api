import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { randomBytes, scryptSync } from 'crypto'
import { Manager } from 'src/resource/database/entity/manager.entity'
import { ILike, Not, Repository } from 'typeorm'

@Injectable()
export class ManagerService {
  constructor(
    @InjectRepository(Manager)
    private readonly managerRepository: Repository<Manager>
  ) {}

  async list(query?: string) {
    const keyword = query?.trim()

    return await this.managerRepository.find({
      where: keyword ? [
        { name: ILike(`%${keyword}%`) },
        { department: ILike(`%${keyword}%`) },
        { title: ILike(`%${keyword}%`) },
        { loginId: ILike(`%${keyword}%`) }
      ] : {},
      order: { department: 'ASC', title: 'ASC', name: 'ASC' }
    })
  }

  async getById(id: string) {
    const manager = await this.managerRepository.findOne({ where: { id } })
    if (!manager) throw new NotFoundException('Manager not found.')

    return manager
  }

  async create(payload: {
    name: string
    department: string
    title: string
    isActive?: boolean
    loginId?: string | null
    password?: string | null
  }) {
    const loginFields = await this.resolveLoginFields(payload.loginId ?? null, payload.password ?? null)

    const manager = this.managerRepository.create({
      name: payload.name.trim(),
      department: payload.department.trim(),
      title: payload.title.trim(),
      isActive: payload.isActive ?? true,
      loginId: loginFields.loginId,
      passwordHash: loginFields.passwordHash,
      passwordSalt: loginFields.passwordSalt
    })

    return await this.managerRepository.save(manager)
  }

  async update(id: string, payload: Partial<Manager> & { password?: string | null }) {
    const manager = await this.getById(id)
    const loginFields = await this.resolveLoginFields(
      Object.prototype.hasOwnProperty.call(payload, 'loginId') ? (payload.loginId ?? null) : undefined,
      payload.password,
      id
    )

    if (payload.name !== undefined) manager.name = payload.name.trim()
    if (payload.department !== undefined) manager.department = payload.department.trim()
    if (payload.title !== undefined) manager.title = payload.title.trim()
    if (payload.isActive !== undefined) manager.isActive = payload.isActive
    if (loginFields.loginId !== undefined) manager.loginId = loginFields.loginId
    if (loginFields.passwordHash !== undefined) manager.passwordHash = loginFields.passwordHash
    if (loginFields.passwordSalt !== undefined) manager.passwordSalt = loginFields.passwordSalt

    return await this.managerRepository.save(manager)
  }

  private async resolveLoginFields(
    loginId?: string | null,
    password?: string | null,
    excludeManagerId?: string
  ) {
    const result: {
      loginId?: string | null
      passwordHash?: string | null
      passwordSalt?: string | null
    } = {}

    if (loginId !== undefined) {
      const normalizedLoginId = loginId?.trim() || null

      if (normalizedLoginId) {
        const duplicated = await this.managerRepository.findOne({
          where: {
            loginId: normalizedLoginId,
            ...(excludeManagerId ? { id: Not(excludeManagerId) } : {})
          }
        })
        if (duplicated) throw new BadRequestException('Login ID already exists.')
      }

      result.loginId = normalizedLoginId

      if (normalizedLoginId === null) {
        result.passwordHash = null
        result.passwordSalt = null
      }
    }

    if (password !== undefined) {
      if (!password) {
        if (result.loginId === null) {
          result.passwordHash = null
          result.passwordSalt = null
        }
      } else {
        const salt = randomBytes(16).toString('hex')
        result.passwordSalt = salt
        result.passwordHash = scryptSync(password, salt, 64).toString('hex')
      }
    }

    return result
  }
}
