import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn
} from 'typeorm'
import { Manager } from './manager.entity'

export enum AssetCategory {
  SERVER = 'server',
  NETWORK = 'network',
  PARTS = 'parts',
  OTHER = 'other'
}

export enum AssetStatus {
  ACTIVE = 'active',
  DISPOSED = 'disposed'
}

@Entity()
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 120, unique: true })
  serialNumber: string

  @Column({ length: 160 })
  name: string

  @Column({ type: 'enum', enum: AssetCategory })
  category: AssetCategory

  @Column({ type: 'enum', enum: AssetStatus, default: AssetStatus.ACTIVE })
  status: AssetStatus

  @Column({ length: 160 })
  location: string

  @Column({ type: 'jsonb', default: {} })
  metadata: Record<string, unknown>

  @Column({ type: 'text', nullable: true })
  notes: string | null

  @Column({ type: 'timestamp', nullable: true })
  disposedAt: Date | null

  @Column({ type: 'text', nullable: true })
  disposeReason: string | null

  @ManyToOne(() => Manager, (manager) => manager.primaryAssets, { nullable: false, eager: true })
  @JoinColumn({ name: 'primaryManagerId' })
  primaryManager: Manager

  @RelationId((asset: Asset) => asset.primaryManager)
  primaryManagerId: string

  @ManyToOne(() => Manager, (manager) => manager.secondaryAssets, { nullable: true, eager: true })
  @JoinColumn({ name: 'secondaryManagerId' })
  secondaryManager: Manager | null

  @RelationId((asset: Asset) => asset.secondaryManager)
  secondaryManagerId: string | null

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
