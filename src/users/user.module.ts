
import { Module } from '@nestjs/common';
import { TransactionResolver } from './transaction.resolver.js';
import { TransactionService } from './transaction.service.js';
import { UserResolver } from './user.resolver.js';
import { UserService } from './user.service.js';

@Module({
  providers: [
    UserResolver,
    UserService,
    TransactionResolver,
    TransactionService,
  ],
})
export class UserModule {}
