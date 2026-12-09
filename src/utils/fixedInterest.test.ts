import assert from 'node:assert/strict';
import { FixedInterestHolding } from '../types/portfolio';
import { getMaturityUrgency, sortFixedInterestHoldings } from './fixedInterest';

function makeHolding(overrides: Partial<FixedInterestHolding>): FixedInterestHolding {
  return {
    id: overrides.id || 'fi-1',
    institution: overrides.institution || 'ANZ',
    name: overrides.name || 'Term Deposit',
    category: overrides.category || 'term_deposit',
    taxType: overrides.taxType || 'pie',
    valueNZD: overrides.valueNZD ?? 10000,
    ...overrides,
  };
}

export const fixedInterestTestCases: Array<[string, () => void]> = [
  [
    'sortFixedInterestHoldings: defaults to closest maturity first, undated last, tie-breaks by bank',
    () => {
      const input: FixedInterestHolding[] = [
        makeHolding({ id: 'cash', institution: 'ANZ', name: 'Call Cash', category: 'cash' }),
        makeHolding({ id: 'late', institution: 'ASB', name: 'Late TD', maturityDate: '2027-09-01' }),
        makeHolding({ id: 'same-b', institution: 'BNZ', name: 'May TD', maturityDate: '2027-02-15' }),
        makeHolding({ id: 'same-a', institution: 'ANZ', name: 'May TD', maturityDate: '2027-02-15' }),
        makeHolding({ id: 'soon', institution: 'Kiwibank', name: 'Soon TD', maturityDate: '2026-12-20' }),
      ];

      const sorted = sortFixedInterestHoldings(input, 'maturity');
      assert.deepEqual(
        sorted.map((h) => h.id),
        ['soon', 'same-a', 'same-b', 'late', 'cash']
      );
      // Original array should not be mutated
      assert.equal(input[0].id, 'cash');
    },
  ],
  [
    'sortFixedInterestHoldings: bank mode groups alphabetically and orders by maturity within each bank',
    () => {
      const input: FixedInterestHolding[] = [
        makeHolding({ id: 'kb-1', institution: 'Kiwibank', name: 'TD 1', maturityDate: '2027-01-10' }),
        makeHolding({ id: 'anz-late', institution: 'ANZ', name: 'Late TD', maturityDate: '2027-11-01' }),
        makeHolding({ id: 'anz-cash', institution: 'anz', name: 'Call Cash', category: 'cash' }),
        makeHolding({ id: 'anz-early', institution: 'ANZ', name: 'Early TD', maturityDate: '2027-01-05' }),
        makeHolding({ id: 'asb-1', institution: 'ASB', name: 'ASB TD', maturityDate: '2027-06-01' }),
      ];

      const sorted = sortFixedInterestHoldings(input, 'bank');
      assert.deepEqual(
        sorted.map((h) => h.id),
        ['anz-early', 'anz-late', 'anz-cash', 'asb-1', 'kb-1']
      );
    },
  ],
  [
    'getMaturityUrgency: classifies matured, soon (<=30d), normal (>30d), and missing dates',
    () => {
      assert.equal(getMaturityUrgency(undefined, '2026-12-09'), null);
      assert.equal(getMaturityUrgency('2026-12-08', '2026-12-09'), 'matured');
      assert.equal(getMaturityUrgency('2026-12-09', '2026-12-09'), 'soon');
      assert.equal(getMaturityUrgency('2027-01-08', '2026-12-09'), 'soon');
      assert.equal(getMaturityUrgency('2027-01-09', '2026-12-09'), 'normal');
    },
  ],
];
