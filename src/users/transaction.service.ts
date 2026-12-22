
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class TransactionService {
  constructor(private readonly prisma: PrismaService) {}

  private validateAmount(amount: string): Prisma.Decimal {
    if (!/^\d{1,16}(\.\d{1,2})?$/.test(amount)) {
      throw new BadRequestException(
        'Amount must be positive and have at most two decimal places',
      );
    }

    const value = new Prisma.Decimal(amount);

    if (value.lessThanOrEqualTo(0)) {
      throw new BadRequestException('Amount must be greater than zero');
    }

    return value;
  }

  async deposit(accountId: number, amount: string) {
    const value = this.validateAmount(amount);

    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id FROM accounts
        WHERE id = ${accountId}
        FOR UPDATE
      `;

      const account = await tx.account.findUnique({
        where: { id: accountId },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      return tx.transaction.create({
        data: {
          accountToId: accountId,
          amount: value,
          status: 'COMPLETED',
        },
      });
    });
  }

  async withdrawal(accountId: number, amount: string) {
    const value = this.validateAmount(amount);

    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`
        SELECT id FROM accounts
        WHERE id = ${accountId}
        FOR UPDATE
      `;

      const account = await tx.account.findUnique({
        where: { id: accountId },
      });

      if (!account) {
        throw new NotFoundException('Account not found');
      }

      const totals = await tx.transaction.aggregate({
        where: {
          accountFromId: accountId,
          status: { in: ['COMPLETED', 'HELD'] },
        },
        _sum: { amount: true },
      });

      const incoming = await tx.transaction.aggregate({
        where: {
          accountToId: accountId,
          status: 'COMPLETED',
        },
        _sum: { amount: true },
      });

      const balance = (incoming._sum.amount ?? new Prisma.Decimal(0))
        .minus(totals._sum.amount ?? new Prisma.Decimal(0));

      if (balance.lessThan(value)) {
        throw new BadRequestException('Insufficient available balance');
      }

      return tx.transaction.create({
        data: {
          accountFromId: accountId,
          amount: value,
          status: 'COMPLETED',
        },
      });
    });
  }

  async transfer(
    fromAccountId: number,
    toAccountId: number,
    amount: string,
  ) {
    if (fromAccountId === toAccountId) {
      throw new BadRequestException('Source and destination must differ');
    }

    const value = this.validateAmount(amount);

    return this.prisma.$transaction(async (tx) => {
      const firstId = Math.min(fromAccountId, toAccountId);
      const secondId = Math.max(fromAccountId, toAccountId);

      await tx.$queryRaw`
        SELECT id FROM accounts
        WHERE id = ${firstId}
        FOR UPDATE
      `;

      await tx.$queryRaw`
        SELECT id FROM accounts
        WHERE id = ${secondId}
        FOR UPDATE
      `;

      const [from, to] = await Promise.all([
        tx.account.findUnique({ where: { id: fromAccountId } }),
        tx.account.findUnique({ where: { id: toAccountId } }),
      ]);

      if (!from || !to) {
        throw new NotFoundException('Account not found');
      }

      if (from.currency !== to.currency) {
        throw new BadRequestException('Account currencies must match');
      }

      const totals = await tx.transaction.aggregate({
        where: {
          accountFromId: fromAccountId,
          status: { in: ['COMPLETED', 'HELD'] },
        },
        _sum: { amount: true },
      });

      const incoming = await tx.transaction.aggregate({
        where: {
          accountToId: fromAccountId,
          status: 'COMPLETED',
        },
        _sum: { amount: true },
      });

      const balance = (incoming._sum.amount ?? new Prisma.Decimal(0))
        .minus(totals._sum.amount ?? new Prisma.Decimal(0));

      if (balance.lessThan(value)) {
        throw new BadRequestException('Insufficient available balance');
      }

      const debit = await tx.transaction.create({
        data: {
          accountFromId: fromAccountId,
          accountToId: toAccountId,
          amount: value,
          status: 'COMPLETED',
        },
      });

      return debit;
    });
  }
}
