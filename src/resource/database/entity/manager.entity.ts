import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { Asset } from './asset.entity'

@Entity()
export class Manager {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ length: 120 })
  name: string

  @Column({ length: 120 })
  department: string

  @Column({ length: 120 })
  title: string

  @Column({ default: true })
  isActive: boolean

  @Column({ length: 64, nullable: true, unique: true })
  loginId: string | null

  @Column({ type: 'text', nullable: true })
  passwordHash: string | null

  @Column({ type: 'text', nullable: true })
  passwordSalt: string | null

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date

  @OneToMany(() => Asset, (asset) => asset.primaryManager)
  primaryAssets: Asset[]

  @OneToMany(() => Asset, (asset) => asset.secondaryManager)
  secondaryAssets: Asset[]
}
