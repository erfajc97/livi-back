import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';

@Entity('user_addresses')
export class UserAddress {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Index()
  @Column({ type: 'bigint' })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  // Nombre para identificar la dirección ("Casa", "Oficina", ...)
  @Column()
  alias: string;

  @Column()
  provincia: string;

  @Column()
  ciudad: string;

  @Column()
  direccion: string;

  @Column({ nullable: true })
  referencia: string;

  @Column()
  telefono: string;

  // Quién recibe en esta dirección, si no es el dueño de la cuenta (opcional).
  @Column({ type: 'varchar', length: 200, nullable: true })
  recipientName: string | null;

  @Column({ default: false })
  isDefault: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
