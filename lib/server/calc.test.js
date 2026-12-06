import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDailyRows } from './calc.js';

test('salary history changes payroll from its effective month without rewriting prior months', () => {
  const data = {
    daily: [{ date: '2026-10-31' }, { date: '2026-11-01' }, { date: '2026-12-01' }],
    notes: [],
    staff: [{ id: 1, salary: 250 }],
    attendance: [
      { staff_id: 1, work_date: '2026-10-31', status: 'P' },
      { staff_id: 1, work_date: '2026-11-01', status: 'P' },
      { staff_id: 1, work_date: '2026-12-01', status: 'P' },
    ],
    salaryHistory: [
      { staff_id: 1, effective_month: '0000-01', salary: 100 },
      { staff_id: 1, effective_month: '2026-11', salary: 200 },
      { staff_id: 1, effective_month: '2026-12', salary: 250 },
    ],
    customerTx: [],
    vendorTx: [],
  };

  const rows = buildDailyRows(data);

  assert.deepEqual(
    rows.map(({ date, salaries }) => [date, salaries]),
    [
      ['2026-10-31', 100],
      ['2026-11-01', 200],
      ['2026-12-01', 250],
    ],
  );
});

test('cash sale includes advances and credit receipts without double-counting expected closing', () => {
  const rows = buildDailyRows({
    daily: [
      {
        date: '2026-12-01',
        float_cash: 100,
        after_closing: 10,
        advance_received: 25,
        credit_receipts: 40,
      },
    ],
    notes: [{ date: '2026-12-01', d10: 0, d50: 0, d100: 0, d500: 0, d1000: 1, d5000: 0 }],
    staff: [],
    attendance: [],
    salaryHistory: [],
    customerTx: [],
    vendorTx: [],
  });

  assert.equal(rows[0].cash_sale, 975);
  assert.equal(rows[0].expected_closing, 975);
});
