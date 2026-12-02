import { ApiProperty } from '@nestjs/swagger';
import { ProductResponseDto } from '../../products/dto/product-response.dto';
import { LandingSection, SectionPlacement, SectionType, SectionItem } from '../entities/landing-section.entity';

export class LandingSectionResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'ÚLTIMOS INGRESOS' })
  title: string;

  @ApiProperty({ example: 1 })
  order: number;

  @ApiProperty({ enum: SectionPlacement, example: SectionPlacement.HOME })
  placement: SectionPlacement;

  @ApiProperty({ enum: SectionType })
  type: SectionType;

  @ApiProperty({ required: false })
  body: string | null;

  @ApiProperty({ required: false })
  imageUrl: string | null;

  @ApiProperty({ required: false })
  items: SectionItem[];

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ type: [ProductResponseDto] })
  products: ProductResponseDto[];

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

  constructor(section: LandingSection) {
    this.id = Number(section.id);
    this.title = section.title;
    this.order = section.order;
    this.placement = section.placement;
    this.type = section.type ?? SectionType.PRODUCTS;
    this.body = section.body ?? null;
    this.imageUrl = section.imageUrl ?? null;
    this.items = section.items ?? [];
    this.isActive = section.isActive;
    this.createdAt = section.createdAt;
    this.updatedAt = section.updatedAt;
    this.products = (section.products ?? []).map(
      (product) => new ProductResponseDto(product, false),
    );
  }
}
