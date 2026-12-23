// What the browser remembers about an order. Stored text can be stale or edited, so every read is checked.
// Storage can be blocked (private windows); the order then lasts only for the visit.
const read = (store, key) => { try { return window[store].getItem(key) } catch { return null } }
export const save = (store, key, value) => { try { window[store].setItem(key, JSON.stringify(value)) } catch { /* blocked */ } }
const parse = text => { try { return JSON.parse(text) || {} } catch { return {} } }

export const CART = 'ember-oak-cart', PICKUP = 'ember-oak-pickup', PLACED = 'ember-oak-placed'

// Keep only { id: whole number from 1 to 20 }.
export const parseCart = text => Object.fromEntries(Object.entries(parse(text)).filter(([, q]) => Number.isInteger(q) && q > 0 && q <= 20))

// `time` is '' until the customer picks one themselves.
export const parsePickup = text => {
  const { cafe, time } = parse(text)
  return { cafe: typeof cafe === 'string' ? cafe : 'pearl', time: typeof time === 'string' ? time : '' }
}

export const loadCart = () => parseCart(read('localStorage', CART))
export const loadPickup = () => parsePickup(read('localStorage', PICKUP))
// The last confirmed order, so a refresh keeps the confirmation. This tab only.
export const loadPlaced = () => { const o = parse(read('sessionStorage', PLACED)); return o.id && Array.isArray(o.lines) ? o : null }
