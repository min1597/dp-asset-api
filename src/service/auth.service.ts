import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'
import { Manager } from 'src/resource/database/entity/manager.entity'
import { Repository } from 'typeorm'

type SessionUser = {
  id: string
  loginId: string
  name: string
}

@Injectable()
export class AuthService {
  private readonly sessions = new Map<string, SessionUser>()

  constructor(
    @InjectRepository(Manager)
    private readonly managerRepository: Repository<Manager>
  ) {}

  async getStatus(token?: string | null) {
    const managers = await this.managerRepository.find()
    const session = token ? this.sessions.get(token) ?? null : null

    return {
      hasAdminAccount: managers.some((manager) => manager.loginId && manager.passwordHash && manager.passwordSalt),
      authenticated: !!session,
      user: session
    }
  }

  async setup(payload: { loginId: string, password: string, name: string, department: string, title: string }) {
    const managers = await this.managerRepository.find()
    if (managers.some((manager) => manager.loginId && manager.passwordHash && manager.passwordSalt)) {
      throw new ForbiddenException('Admin account is already configured.')
    }

    const salt = randomBytes(16).toString('hex')
    const passwordHash = scryptSync(payload.password, salt, 64).toString('hex')

    const manager = this.managerRepository.create({
      name: payload.name.trim(),
      department: payload.department.trim(),
      title: payload.title.trim(),
      isActive: true,
      loginId: payload.loginId.trim(),
      passwordHash,
      passwordSalt: salt
    })

    const saved = await this.managerRepository.save(manager)
    return this.issueSession(saved)
  }

  async login(loginId: string, password: string) {
    const manager = await this.managerRepository.findOne({
      where: { loginId: loginId.trim() }
    })

    if (!manager?.passwordHash || !manager.passwordSalt) {
      throw new UnauthorizedException('Invalid credentials.')
    }

    const passwordHash = scryptSync(password, manager.passwordSalt, 64)
    const storedHash = Buffer.from(manager.passwordHash, 'hex')

    if (storedHash.length !== passwordHash.length || !timingSafeEqual(storedHash, passwordHash)) {
      throw new UnauthorizedException('Invalid credentials.')
    }

    return this.issueSession(manager)
  }

  getUserFromToken(token?: string | null) {
    if (!token) return null
    return this.sessions.get(token) ?? null
  }

  logout(token?: string | null) {
    if (token) this.sessions.delete(token)
    return null
  }

  private issueSession(manager: Manager) {
    const token = randomBytes(32).toString('hex')
    const user = {
      id: manager.id,
      loginId: manager.loginId!,
      name: manager.name
    }

    this.sessions.set(token, user)
    return { token, user }
  }
}
