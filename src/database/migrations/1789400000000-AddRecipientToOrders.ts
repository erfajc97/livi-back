import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Quién recibe el pedido (venta manual con destinatario distinto del comprador).
 * Órdenes anteriores: recibe el comprador, así que se rellena con sus datos.
 */
export class AddRecipientToOrders1789400000000 implements MigrationInterface {
  name = 'AddRecipientToOrders1789400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "recipientName" varchar(200)`);
    await queryRunner.query(`ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "recipientPhone" varchar(40)`);
    await queryRunner.query(`ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "recipientCedula" varchar(40)`);
    await queryRunner.query(`ALTER TABLE "user_addresses" ADD COLUMN IF NOT EXISTS "recipientName" varchar(200)`);
    await queryRunner.query(`
      UPDATE "orders"
      SET "recipientName" = "customerName",
          "recipientPhone" = "customerPhone",
          "recipientCedula" = "customerCedula"
      WHERE "recipientName" IS NULL
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user_addresses" DROP COLUMN IF EXISTS "recipientName"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN IF EXISTS "recipientCedula"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN IF EXISTS "recipientPhone"`);
    await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN IF EXISTS "recipientName"`);
  }
}
