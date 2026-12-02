import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { AddressesService } from './addresses.service';
import { AddressesController } from './addresses.controller';
import { UsersAdminController } from './users-admin.controller';
import { User } from './entities/user.entity';
import { UserAddress } from './entities/user-address.entity';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserAddress]), EmailModule],
  controllers: [UsersController, AddressesController, UsersAdminController],
  providers: [UsersService, AddressesService],
  exports: [UsersService],
})
export class UsersModule {}
