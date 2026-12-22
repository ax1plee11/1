
import { Args, Int, Mutation, Resolver } from '@nestjs/graphql';
import { TransactionType } from './user.types.js';
import { TransactionService } from './transaction.service.js';

@Resolver()
export class TransactionResolver {
  constructor(
    private readonly transactionService: TransactionService,
  ) {}

  @Mutation(() => TransactionType)
  deposit(
    @Args('accountId', { type: () => Int }) accountId: number,
    @Args('amount') amount: string,
  ): Promise<TransactionType> {
    return this.transactionService.deposit(accountId, amount);
  }

  @Mutation(() => TransactionType)
  withdrawal(
    @Args('accountId', { type: () => Int }) accountId: number,
    @Args('amount') amount: string,
  ): Promise<TransactionType> {
    return this.transactionService.withdrawal(accountId, amount);
  }

  @Mutation(() => TransactionType)
  transfer(
    @Args('fromAccountId', { type: () => Int }) fromAccountId: number,
    @Args('toAccountId', { type: () => Int }) toAccountId: number,
    @Args('amount') amount: string,
  ): Promise<TransactionType> {
    return this.transactionService.transfer(
      fromAccountId,
      toAccountId,
      amount,
    );
  }
}
