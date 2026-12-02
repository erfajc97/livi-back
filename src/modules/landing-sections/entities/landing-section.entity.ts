import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';

/** Dónde se pinta la sección: home o el bloque de recomendados del carrito. */
export enum SectionPlacement {
  HOME = 'home',
  CART = 'cart',
}

/** Tipo de bloque: carrusel de productos, mosaicos de categoría o "look". */
export enum SectionType {
  PRODUCTS = 'products',
  CATEGORIES = 'categories',
  LOOK = 'look',
}

export interface SectionItem {
  label: string;
  imageUrl: string;
  href?: string;
}

@Entity('landing_sections')
export class LandingSection {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column()
  title: string;

  @Column({ type: 'int' })
  order: number;

  @Column({ type: 'varchar', length: 20, default: SectionPlacement.HOME })
  placement: SectionPlacement;

  @Column({ type: 'varchar', length: 20, default: SectionType.PRODUCTS })
  type: SectionType;

  /** Texto descriptivo (tipo look). */
  @Column({ type: 'text', nullable: true })
  body: string | null;

  /** Imagen principal (tipo look). */
  @Column({ type: 'varchar', nullable: true })
  imageUrl: string | null;

  /** Mosaicos configurables (tipo categories): nombre + imagen + enlace. */
  @Column({ type: 'jsonb', default: () => "'[]'" })
  items: SectionItem[];

  @Column({ default: true })
  isActive: boolean;

  /** Orden de los productos dentro de la sección (ids). El primero se destaca. */
  @Column({ type: 'int', array: true, default: () => "'{}'" })
  productOrder: number[];

  @ManyToMany(() => Product)
  @JoinTable({
    name: 'landing_section_products',
    joinColumn: { name: 'landingSectionId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'productId', referencedColumnName: 'id' },
  })
  products: Product[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
