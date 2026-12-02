import {
  IsBoolean,
  IsNumber,
  Min,
  IsPositive,
  IsOptional,
  IsString,
  IsArray,
  IsEmail,
  IsNotEmpty,
  IsIn,
  ArrayMinSize,
  ValidateNested,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreateOrderItemDto } from './create-order-item.dto';

/**
 * Métodos de entrega válidos. Los SERVIENTREGA_* generan guía: la orden queda
 * pagada y espera despacho. Los otros se entregan en el acto.
 */
export const MANUAL_SALE_DELIVERY_METHODS = [
  'ENTREGA_PERSONAL',
  'RETIRO_PIWU',
  'SERVIENTREGA_GYE',
  'SERVIENTREGA_NACIONAL',
] as const;

export type ManualSaleDeliveryMethod =
  (typeof MANUAL_SALE_DELIVERY_METHODS)[number];

/**
 * Datos del comprador cuando la venta no es de un cliente ya registrado.
 * En el canal "redes" el admin no tiene ficha del cliente: la crea aquí.
 */
export class ManualSaleCustomerDto {
  @ApiProperty({ example: 'María' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del cliente es obligatorio' })
  firstName: string;

  @ApiPropertyOptional({ example: 'Pérez' })
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty({ example: 'maria@gmail.com' })
  @IsEmail({}, { message: 'El correo del cliente no es válido' })
  email: string;

  @ApiPropertyOptional({ example: '0999707768' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: '0912345678' })
  @IsString()
  @IsOptional()
  cedula?: string;

  @ApiPropertyOptional({ example: 'Guayaquil' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ example: 'Guayas' })
  @IsString()
  @IsOptional()
  province?: string;

  @ApiPropertyOptional({ example: 'Urdesa Central, calle 3ra #123' })
  @IsString()
  @IsOptional()
  address?: string;
}

/** Datos de quien recibe el paquete cuando no es quien compra (regalos, familiares). */
export class ManualOrderRecipientDto {
  @ApiProperty({ example: 'María' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Pérez' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: '0991234567' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  cedula?: string;

  @ApiPropertyOptional({ description: 'Obligatoria si la entrega es Servientrega' })
  @IsString()
  @IsOptional()
  province?: string;

  @ApiPropertyOptional({ description: 'Obligatoria si la entrega es Servientrega' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ description: 'Obligatoria si la entrega es Servientrega' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ description: 'Obligatoria si la entrega es Servientrega' })
  @IsString()
  @IsOptional()
  reference?: string;

  @ApiPropertyOptional({
    description: 'Guardar esta dirección en la cuenta del cliente (queda con el nombre de quien recibe)',
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  saveToCustomer?: boolean;
}

/**
 * Línea de una venta manual. `priceOverride` solo existe aquí (panel admin): lo
 * usan los combos, cuyo precio se reparte entre sus productos. No se acepta en
 * los pedidos de clientes (POST /orders), donde el precio siempre es el del catálogo.
 */
export class ManualOrderItemDto extends CreateOrderItemDto {
  @ApiPropertyOptional({ description: 'Precio unitario forzado (líneas de combo)' })
  @IsNumber()
  @IsOptional()
  @Min(0)
  priceOverride?: number;
}

export class CreateManualOrderDto {
  @ApiPropertyOptional({
    description:
      'ID de un cliente ya registrado. Se omite cuando se envía `customer`.',
  })
  @ValidateIf((dto: CreateManualOrderDto) => !dto.customer)
  @IsNumber({}, { message: 'Indica un cliente existente o los datos del cliente nuevo' })
  @IsPositive()
  @IsOptional()
  userId?: number;

  @ApiPropertyOptional({
    type: ManualSaleCustomerDto,
    description:
      'Datos del cliente nuevo (canal redes). Si el correo ya existe se reutiliza esa cuenta.',
  })
  @ValidateIf((dto: CreateManualOrderDto) => !dto.userId)
  @ValidateNested()
  @Type(() => ManualSaleCustomerDto)
  @IsOptional()
  customer?: ManualSaleCustomerDto;

  @ApiProperty({ type: [ManualOrderItemDto], description: 'Order items' })
  @IsArray()
  @ArrayMinSize(1, { message: 'Order must have at least one item' })
  @ValidateNested({ each: true })
  @Type(() => ManualOrderItemDto)
  items: ManualOrderItemDto[];

  @ApiPropertyOptional({ example: 'EFECTIVO', description: 'Payment method' })
  @IsString()
  @IsOptional()
  paymentMethod?: string;

  @ApiPropertyOptional({
    enum: MANUAL_SALE_DELIVERY_METHODS,
    description:
      'Forma de entrega. SERVIENTREGA_* deja la orden en "Pagado" a la espera de la guía; el resto se marca entregada.',
  })
  @IsIn(MANUAL_SALE_DELIVERY_METHODS as unknown as string[])
  @IsOptional()
  deliveryMethod?: ManualSaleDeliveryMethod;

  @ApiPropertyOptional({
    description:
      'ID de una dirección guardada del cliente registrado (se guarda un snapshot en la orden).',
  })
  @IsNumber()
  @IsOptional()
  addressId?: number;

  @ApiPropertyOptional({
    description:
      'Monto de envío editable. Solo aplica a ENTREGA_PERSONAL (entrega coordinada). Por defecto 0.',
  })
  @IsNumber()
  @Min(0)
  @IsOptional()
  shippingCost?: number;

  @ApiPropertyOptional({ description: 'Nota o lugar de entrega coordinada' })
  @IsString()
  @IsOptional()
  deliveryNote?: string;

  @ApiPropertyOptional({ description: 'Código de cupón (se valida en servidor)' })
  @IsString()
  @IsOptional()
  couponCode?: string;

  @ApiPropertyOptional({
    type: ManualOrderRecipientDto,
    description:
      'Quién recibe, si no es el comprador. Si no se envía, recibe el cliente.',
  })
  @ValidateNested()
  @Type(() => ManualOrderRecipientDto)
  @IsOptional()
  recipient?: ManualOrderRecipientDto;

  @ApiPropertyOptional({ description: 'Discount amount in dollars' })
  @IsNumber()
  @IsOptional()
  discountAmount?: number;

  @ApiPropertyOptional({ description: 'Notes for the order' })
  @IsString()
  @IsOptional()
  notes?: string;
}
