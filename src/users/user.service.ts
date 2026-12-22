
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AccountType, MonthlyStatsType, UserType } from './user.types.js';

interface MonthlyAccumulator {
  income: bigint;
  expense: bigint;
  count: number;
}

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}

  private toCents(amount: { toFixed(decimalPlaces?: number): string }): bigint {
    const [whole, fraction = '00'] = amount.toFixed(2).split('.');
    return BigInt(whole) * 100n + BigInt(fraction);
  }

  private formatCents(cents: bigint): string {
    const sign = cents < 0n ? '-' : '';
    const absolute = cents < 0n ? -cents : cents;

    return `${sign}${absolute / 100n}.${(absolute % 100n)
      .toString()
      .padStart(2, '0')}`;
  }

  async getUser(name: string): Promise<UserType | null> {
    const user = await this.prisma.user.findFirst({
      where: { name },
      include: {
        accounts: {
          include: {
            incoming: {
              include: {
                accountFrom: {
                  select: { userId: true },
                },
              },
            },
            outgoing: {
              include: {
                accountTo: {
                  select: { userId: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    const monthly = new Map<string, MonthlyAccumulator>();

    const accounts: AccountType[] = user.accounts.map((account) => {
      let balance = 0n;
      let heldOutgoing = 0n;

      const transactions = new Map<
        number,
        { amount: string; createdAt: Date }
      >();

      for (const transaction of account.incoming) {
        const amount = this.toCents(transaction.amount);

        if (transaction.status === 'COMPLETED') {
          balance += amount;

          if (
            transaction.accountFrom?.userId !== user.id
          ) {
            this.addMonthly(
              monthly,
              transaction.createdAt,
              account.currency,
              'income',
              amount,
            );
          }
        }

        transactions.set(transaction.id, {
          amount: transaction.amount.toFixed(2),
          createdAt: transaction.createdAt,
        });
      }

      for (const transaction of account.outgoing) {
        const amount = this.toCents(transaction.amount);

        if (transaction.status === 'COMPLETED') {
          balance -= amount;

          if (
            transaction.accountTo?.userId !== user.id
          ) {
            this.addMonthly(
              monthly,
              transaction.createdAt,
              account.currency,
              'expense',
              amount,
            );
          }
        } else if (transaction.status === 'HELD') {
          heldOutgoing += amount;
        }

        transactions.set(transaction.id, {
          amount: transaction.amount.toFixed(2),
          createdAt: transaction.createdAt,
        });
      }

      return {
        id: account.id,
        currency: account.currency,
        balance: this.formatCents(balance),
        available: this.formatCents(balance - heldOutgoing),
        transactions: [...transactions.values()].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        ),
      };
    });

    const monthlyStats: MonthlyStatsType[] = [...monthly.entries()]
      .map(([key, value]) => {
        const [month, currency] = key.split('|');

        return {
          month,
          currency,
          income: this.formatCents(value.income),
          expense: this.formatCents(value.expense),
          count: value.count,
        };
      })
      .sort((a, b) => {
        const monthOrder = b.month.localeCompare(a.month);
        return monthOrder || a.currency.localeCompare(b.currency);
      });

    return {
      id: user.id,
      name: user.name,
      accounts,
      monthlyStats,
    };
  }

  private addMonthly(
    monthly: Map<string, MonthlyAccumulator>,
    date: Date,
    currency: string,
    type: 'income' | 'expense',
    amount: bigint,
  ): void {
    const month = date.toISOString().slice(0, 7);
    const key = `${month}|${currency}`;

    const stats = monthly.get(key) ?? {
      income: 0n,
      expense: 0n,
      count: 0,
    };

    if (type === 'income') {
      stats.income += amount;
    } else {
      stats.expense += amount;
    }

    stats.count += 1;
    monthly.set(key, stats);
  }
}
