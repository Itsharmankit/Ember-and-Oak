import { test } from 'node:test'
import assert from 'node:assert/strict'
import { priceOrder } from './data.js'

test('prices an order from the server menu', () => {
  assert.equal(priceOrder([{ id: 'nitro', qty: 2 }, { id: 'croissant', qty: 1 }]).total, 1475)
})

test('rejects bad orders', () => {
  assert.throws(() => priceOrder([]))
  assert.throws(() => priceOrder([{ id: 'nope', qty: 1 }]))
  assert.throws(() => priceOrder([{ id: 'nitro', qty: 0 }]))
  assert.throws(() => priceOrder([{ id: 'nitro', qty: 1.5 }]))
})
