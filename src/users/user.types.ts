import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class TransactionType {
  @Field()
  amount!: string;

  @Field(() => Date)
  createdAt!: Date;
}

@ObjectType()
export class MonthlyStatsType {
  @Field()
  month!: string;

  @Field()
  currency!: string;

  @Field()
  income!: string;

  @Field()
  expense!: string;

  @Field(() => Int)
  count!: number;
}

@ObjectType()
export class AccountType {
  @Field(() => Int)
  id!: number;

  @Field()
  currency!: string;

  @Field()
  balance!: string;

  @Field()
  available!: string;

  @Field(() => [TransactionType])
  transactions!: TransactionType[];
}

@ObjectType()
export class UserType {
  @Field(() => Int)
  id!: number;

  @Field()
  name!: string;

  @Field(() => [AccountType])
  accounts!: AccountType[];

  @Field(() => [MonthlyStatsType])
  monthlyStats!: MonthlyStatsType[];
}
