import { Args, Int, Mutation, Resolver } from '@nestjs/graphql';
import { TransactionType } from './user.types.js';
import { TransactionService } from './transaction.service.js';

@Resolver()
export class TransactionResolver {
  constructor(
    private readonly transactionService: TransactionService,
  ) {}

  @Mutation(() => TransactionType)
  async deposit(
    @Args('accountId', { type: () => Int }) accountId: number,
    @Args('amount') amount: string,
  ): Promise<TransactionType> {
    const transaction = await this.transactionService.deposit(
      accountId,
      amount,
    );

    return {
      amount: transaction.amount.toFixed(2),
      createdAt: transaction.createdAt,
    };
  }

  @Mutation(() => TransactionType)
  async withdrawal(
    @Args('accountId', { type: () => Int }) accountId: number,
    @Args('amount') amount: string,
  ): Promise<TransactionType> {
    const transaction = await this.transactionService.withdrawal(
      accountId,
      amount,
    );

    return {
      amount: transaction.amount.toFixed(2),
      createdAt: transaction.createdAt,
    };
  }

  @Mutation(() => TransactionType)
  async transfer(
    @Args('fromAccountId', { type: () => Int }) fromAccountId: number,
    @Args('toAccountId', { type: () => Int }) toAccountId: number,
    @Args('amount') amount: string,
  ): Promise<TransactionType> {
    const transaction = await this.transactionService.transfer(
      fromAccountId,
      toAccountId,
      amount,
    );

    return {
      amount: transaction.amount.toFixed(2),
      createdAt: transaction.createdAt,
    };
  }
}
