import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { EntityManager, QueryRunner } from 'typeorm';
import { Product } from './entities/product.entity';
import { ProductVariation } from './entities/product-variation.entity';

/**
 * Stock: por variante (color) cuando la variante lo define (`stock` no nulo) y
 * por producto cuando no (productos simples o variantes sin stock propio).
 * Cuando todas las variantes activas de un producto llevan stock, el stock del
 * producto es la suma de ellas (así listados, "agotado" e inventario del admin
 * siguen leyendo un solo número).
 */
@Injectable()
export class StockService {
  constructor(private dataSource: DataSource) {}

  /**
   * Check if enough units are available for an order.
   */
  checkAvailability(product: Product, quantity: number): boolean {
    return Number(product.stock || 0) >= quantity;
  }

  /**
   * Unidades disponibles de una línea de pedido: las de la variante si ella
   * lleva stock propio; si no, las del producto.
   */
  availableUnits(
    product: Pick<Product, 'stock'>,
    variation?: Pick<ProductVariation, 'stock'> | null,
  ): number {
    if (variation && variation.stock != null) return Math.max(0, Number(variation.stock));
    return Math.max(0, Number(product.stock || 0));
  }

  /**
   * Recalcula product.stock como la suma de las variantes activas cuando todas
   * llevan stock propio. Si alguna no lo lleva, deja el stock del producto.
   */
  async syncProductStock(productId: number, manager: EntityManager): Promise<void> {
    const variations = await manager.find(ProductVariation, {
      where: { productId, isActive: true },
    });
    if (variations.length === 0 || variations.some((v) => v.stock == null)) return;
    const total = variations.reduce((sum, v) => sum + Number(v.stock), 0);
    await manager.update(Product, { id: productId }, { stock: total });
  }

  /**
   * Deduct units for an order.
   * Never throws on insufficient stock — any shortfall is returned as
   * `pendingQuantity` so the caller can decide how to handle it.
   * Uses pessimistic_write lock on the row that holds the stock.
   */
  async deductStock(
    product: Product,
    quantity: number,
    queryRunner: QueryRunner,
    variationId?: number | null,
  ): Promise<{ pendingQuantity: number }> {
    if (variationId) {
      const lockedVariation = await queryRunner.manager.findOne(ProductVariation, {
        where: { id: variationId },
        lock: { mode: 'pessimistic_write' },
      });
      if (lockedVariation && lockedVariation.stock != null) {
        const fulfilled = Math.min(quantity, Math.max(0, lockedVariation.stock));
        if (fulfilled > 0) {
          lockedVariation.stock -= fulfilled;
          await queryRunner.manager.save(ProductVariation, lockedVariation);
          await this.syncProductStock(lockedVariation.productId, queryRunner.manager);
          const fresh = await queryRunner.manager.findOne(Product, { where: { id: product.id } });
          if (fresh) product.stock = fresh.stock;
        }
        return { pendingQuantity: quantity - fulfilled };
      }
    }

    const lockedProduct = await queryRunner.manager.findOne(Product, {
      where: { id: product.id },
      lock: { mode: 'pessimistic_write' },
    });

    if (!lockedProduct) {
      throw new BadRequestException('Producto no encontrado');
    }

    const fulfilled = Math.min(quantity, Math.max(0, lockedProduct.stock));
    const pendingQuantity = quantity - fulfilled;

    if (fulfilled > 0) {
      lockedProduct.stock -= fulfilled;
      await queryRunner.manager.save(Product, lockedProduct);
    }

    product.stock = lockedProduct.stock;
    return { pendingQuantity };
  }

  /**
   * Restore units on order cancellation.
   * Uses pessimistic_write lock on the row that holds the stock.
   */
  async restoreStock(
    product: Product,
    quantity: number,
    queryRunner: QueryRunner,
    variationId?: number | null,
  ): Promise<void> {
    if (variationId) {
      const lockedVariation = await queryRunner.manager.findOne(ProductVariation, {
        where: { id: variationId },
        lock: { mode: 'pessimistic_write' },
      });
      if (lockedVariation && lockedVariation.stock != null) {
        lockedVariation.stock += quantity;
        await queryRunner.manager.save(ProductVariation, lockedVariation);
        await this.syncProductStock(lockedVariation.productId, queryRunner.manager);
        const fresh = await queryRunner.manager.findOne(Product, { where: { id: product.id } });
        if (fresh) product.stock = fresh.stock;
        return;
      }
    }

    const lockedProduct = await queryRunner.manager.findOne(Product, {
      where: { id: product.id },
      lock: { mode: 'pessimistic_write' },
    });

    if (!lockedProduct) {
      throw new BadRequestException('Producto no encontrado');
    }

    lockedProduct.stock += quantity;
    await queryRunner.manager.save(Product, lockedProduct);

    // Sync the passed product reference
    product.stock = lockedProduct.stock;
  }
}
