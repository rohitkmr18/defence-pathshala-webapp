import test from 'node:test';
import assert from 'node:assert/strict';
import { cheapestPack, rupeeLabel } from '../lib/wallet/rupee-hint.ts';

// The results-page card reads the live wallet summary: cheapest enabled pack and its coins.
const plans = [
  { amount_paise: 29900, purchased: 299, promotional: 51 },
  { amount_paise: 9900, purchased: 99, promotional: 11 },
  { amount_paise: 49900, purchased: 499, promotional: 101 },
];

test('cheapest pack is the ₹99 pack with 110 coins, enough for 3 full mocks at 30 coins', () => {
  const pack = cheapestPack(plans);
  assert.deepEqual(pack, { amountPaise: 9900, coins: 110 });
  assert.equal(rupeeLabel(pack.amountPaise), '₹99');
  assert.equal(Math.floor(pack.coins / 30), 3);
});

test('no usable pack means no pack line', () => {
  assert.equal(cheapestPack([]), null);
  assert.equal(cheapestPack([{ amount_paise: 0, purchased: 10, promotional: 0 }]), null);
});
