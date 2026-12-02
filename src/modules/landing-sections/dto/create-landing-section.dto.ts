import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsInt, IsBoolean, IsOptional, IsArray, IsEnum, Min } from 'class-validator';
import { SectionPlacement, SectionType, SectionItem } from '../entities/landing-section.entity';

export class CreateLandingSectionDto {
  @ApiProperty({ example: 'ÚLTIMOS INGRESOS' })
  @IsString()
  title: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  order: number;

  @ApiProperty({
    enum: SectionPlacement,
    example: SectionPlacement.HOME,
    required: false,
    description: 'Dónde se muestra: home (default) o cart (recomendados del carrito)',
  })
  @IsOptional()
  @IsEnum(SectionPlacement)
  placement?: SectionPlacement;

  @ApiProperty({ enum: SectionType, required: false, description: 'products | categories | look' })
  @IsOptional()
  @IsEnum(SectionType)
  type?: SectionType;

  @ApiProperty({ required: false, description: 'Texto (tipo look)' })
  @IsOptional()
  @IsString()
  body?: string | null;

  @ApiProperty({ required: false, description: 'Imagen principal (tipo look)' })
  @IsOptional()
  @IsString()
  imageUrl?: string | null;

  @ApiProperty({ required: false, description: 'Mosaicos [{label,imageUrl,href}] (tipo categories)' })
  @IsOptional()
  @IsArray()
  items?: SectionItem[];

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ example: [1, 2, 3], description: 'Array of product IDs', required: false })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  productIds?: number[];
}
