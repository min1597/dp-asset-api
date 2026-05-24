import { mkdir, readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'
import { AssetCategory, AssetStatus } from './entity/asset.entity'

export type StoredAdminAccount = {
  id: string
  loginId: string
  passwordHash: string
  passwordSalt: string
  createdAt: string
  updatedAt: string
}

export type StoredManager = {
  id: string
  name: string
  department: string
  title: string
  isActive: boolean
  loginId: string | null
  passwordHash: string | null
  passwordSalt: string | null
  createdAt: string
  updatedAt: string
}

export type StoredAsset = {
  id: string
  serialNumber: string
  name: string
  category: AssetCategory
  status: AssetStatus
  location: string
  metadata: Record<string, unknown>
  notes: string | null
  disposedAt: string | null
  disposeReason: string | null
  primaryManagerId: string
  secondaryManagerId: string | null
  createdAt: string
  updatedAt: string
}

type StoreShape = {
  adminAccounts: StoredAdminAccount[]
  managers: StoredManager[]
  assets: StoredAsset[]
}

const storePath = join(process.cwd(), 'data', 'asset-management.json')

async function ensureStore() {
  await mkdir(join(process.cwd(), 'data'), { recursive: true })

  try {
    await readFile(storePath, 'utf8')
  }
  catch {
    const initialData: StoreShape = { adminAccounts: [], managers: [], assets: [] }
    await writeFile(storePath, JSON.stringify(initialData, null, 2), 'utf8')
  }
}

export async function readStore(): Promise<StoreShape> {
  await ensureStore()
  const raw = await readFile(storePath, 'utf8')
  const parsed = JSON.parse(raw) as Partial<StoreShape>

  return {
    adminAccounts: parsed.adminAccounts ?? [],
    managers: (parsed.managers ?? []).map((manager) => ({
      ...manager,
      loginId: manager.loginId ?? null,
      passwordHash: manager.passwordHash ?? null,
      passwordSalt: manager.passwordSalt ?? null
    })),
    assets: parsed.assets ?? []
  }
}

export async function writeStore(data: StoreShape) {
  await ensureStore()
  await writeFile(storePath, JSON.stringify(data, null, 2), 'utf8')
}

export function nowIso() {
  return new Date().toISOString()
}

export function createId() {
  return randomUUID()
}
