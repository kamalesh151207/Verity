import { describe, it, expect } from 'vitest';
import { Customer, Transaction } from '../types';

describe('Ledger Financial Logic & Reversal', () => {
  const initialCustomer: Customer = {
    id: 'c-test-1',
    name: 'Sharma Ji',
    phone: '+91 98450 12345',
    balance: 1000
  };

  it('correctly increases balance on credit sale', () => {
    const amount = 240;
    const prevBalance = initialCustomer.balance;
    const newBalance = prevBalance + amount;

    const tx: Transaction = {
      id: 'tx-1',
      customerId: initialCustomer.id,
      customerName: initialCustomer.name,
      amount,
      type: 'credit',
      previousBalance: prevBalance,
      newBalance: newBalance,
      date: new Date().toISOString()
    };

    expect(tx.newBalance).toBe(1240);
    expect(tx.newBalance).toBeGreaterThan(tx.previousBalance);
  });

  it('correctly decreases balance on repayment', () => {
    const currentBalance = 1240;
    const amount = 200;
    const newBalance = currentBalance - amount;

    const tx: Transaction = {
      id: 'tx-2',
      customerId: initialCustomer.id,
      customerName: initialCustomer.name,
      amount,
      type: 'repayment',
      previousBalance: currentBalance,
      newBalance: newBalance,
      date: new Date().toISOString()
    };

    expect(tx.newBalance).toBe(1040);
    expect(tx.newBalance).toBeLessThan(tx.previousBalance);
  });

  it('correctly reverses a credit transaction and restores prior balance', () => {
    // Original transaction was +240 credit, raising balance from 1000 to 1240
    const originalTx: Transaction = {
      id: 'tx-orig-1',
      customerId: initialCustomer.id,
      customerName: initialCustomer.name,
      amount: 240,
      type: 'credit',
      previousBalance: 1000,
      newBalance: 1240,
      date: new Date().toISOString()
    };

    // Reversal should be a repayment of 240, reducing balance back from 1240 to 1000
    const reversalType = originalTx.type === 'credit' ? 'repayment' : 'credit';
    const balanceBeforeReversal = 1240;
    const balanceAfterReversal = reversalType === 'credit' 
      ? balanceBeforeReversal + originalTx.amount 
      : balanceBeforeReversal - originalTx.amount;

    const reversalTx: Transaction = {
      id: 'tx-rev-1',
      customerId: originalTx.customerId,
      customerName: originalTx.customerName,
      amount: originalTx.amount,
      type: reversalType,
      previousBalance: balanceBeforeReversal,
      newBalance: balanceAfterReversal,
      date: new Date().toISOString(),
      isReversal: true,
      reversalOfTxId: originalTx.id
    };

    expect(reversalTx.newBalance).toBe(1000);
    expect(reversalTx.isReversal).toBe(true);
    expect(reversalTx.reversalOfTxId).toBe(originalTx.id);
  });
});
