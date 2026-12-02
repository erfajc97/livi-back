import { Controller, Get, Post, Body, Param, UseGuards, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { User } from './entities/user.entity';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../common/constants/roles.enum';

/** Endpoints de admin sobre las direcciones guardadas de un cliente (venta manual). */
@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@Controller('users/:userId')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class UsersAdminController {
  constructor(
    private readonly addressesService: AddressesService,
    private readonly dataSource: DataSource,
  ) {}

  @Get('saved-addresses')
  @ApiOperation({ summary: 'Direcciones guardadas de un cliente (admin)' })
  findAddresses(@Param('userId') userId: string) {
    return this.addressesService.findAll(+userId);
  }

  @Post('saved-addresses')
  @ApiOperation({ summary: 'Agregar dirección al perfil de un cliente (admin)' })
  async createAddress(@Param('userId') userId: string, @Body() dto: CreateAddressDto) {
    const exists = await this.dataSource.getRepository(User).findOneBy({ id: +userId });
    if (!exists) throw new NotFoundException(`User with ID ${userId} not found`);
    return this.addressesService.create(+userId, dto);
  }
}
