import { test } from 'node:test'
import assert from 'node:assert/strict'
import { locations, makeOrder, priceOrder } from './data.js'
import { pickupSlots } from './pickup.js'
import { parseCart, parsePickup } from './src/cart.js'

test('prices an order from the server menu', () => {
  assert.equal(priceOrder([{ id: 'nitro', qty: 2 }, { id: 'croissant', qty: 1 }]).total, 1475)
})

test('rejects bad orders', () => {
  assert.throws(() => priceOrder([]))
  assert.throws(() => priceOrder([{ id: 'nope', qty: 1 }]))
  assert.throws(() => priceOrder([{ id: 'nitro', qty: 0 }]))
  assert.throws(() => priceOrder([{ id: 'nitro', qty: 1.5 }]))
})

const pearl = locations[0]
const at = iso => pickupSlots(pearl, 1, new Date(iso)) // Portland is UTC-8 in December

test('offers pickup times only while the café is open', () => {
  const midday = at('2026-12-23T20:07:00Z') // Wed 12:07pm
  assert.equal(midday[0].value, 'asap')
  assert.equal(midday[0].ready, 'Ready around 12:17 pm')
  assert.equal(midday[1].ready, 'Ready Wednesday at 12:30 pm')
  assert.equal(midday[1].label, 'Today, 12:30 pm') // 12:17 ready, rounded up
  assert.equal(midday.at(-1).label, 'Today, 8:45 pm')
  assert.equal(at('2026-12-23T11:00:00Z')[0].label, 'Today, 7:00 am') // 3am, before opening
  assert.equal(at('2026-12-24T06:00:00Z')[0].label, 'Tomorrow, 7:00 am') // 10pm, after closing
  assert.equal(at('2026-12-26T06:00:00Z')[0].label, 'Tomorrow, 8:00 am') // Friday night: weekend hours
})

test('needs a real café and an available time', () => {
  const items = [{ id: 'nitro', qty: 1 }]
  const pickup = pickupSlots(pearl, 1).at(-1).value
  assert.equal(makeOrder({ items, cafe: 'pearl', pickup }).address, '12 Roaster Lane')
  assert.throws(() => makeOrder({ items, cafe: 'nope', pickup }), /café/)
  assert.throws(() => makeOrder({ items, cafe: 'pearl', pickup: '2020-01-01T10:00' }), /pickup time/)
  assert.throws(() => makeOrder(null))
})

test('ignores a broken saved basket or pickup', () => {
  for (const bad of [null, 'oops', '{"cafe":3,"time":{}}']) assert.deepEqual(parsePickup(bad), { cafe: 'pearl', time: '' })
  assert.deepEqual(parsePickup('{"cafe":"hawthorne","time":"asap"}'), { cafe: 'hawthorne', time: 'asap' })
  assert.deepEqual(parseCart('{"nitro":2,"mocha":-1,"tonic":"3","latte":99}'), { nitro: 2 })
  for (const bad of [null, 'oops', 'null', '[]']) assert.deepEqual(parseCart(bad), {})
})
