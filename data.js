// Shared by the API server and the order test. Prices are in cents.
export const menu = [
  { id: 'nitro', cat: 'Cold', name: 'Nitro Cold Brew', price: 550, img: 'cold.jpg', desc: '18-hour steeped Ethiopia Guji with a silky nitro finish.' },
  { id: 'oat-latte', cat: 'Cold', name: 'Iced Oat Latte', price: 525, img: 'oat-latte.jpg', desc: 'Double ristretto poured over oat milk and ice.' },
  { id: 'mocha', cat: 'Cold', name: 'Velvet Mocha', price: 575, img: 'mocha.jpg', desc: 'Dark chocolate, espresso and whipped cream.' },
  { id: 'tonic', cat: 'Cold', name: 'Espresso Tonic', price: 500, img: 'tonic.jpg', desc: 'Bright espresso, tonic and a twist of orange.' },
  { id: 'flat-white', cat: 'Espresso', name: 'Velvet Flat White', price: 475, img: 'flatwhite.jpg', desc: 'Double ristretto with micro-foamed whole or oat milk.' },
  { id: 'latte', cat: 'Espresso', name: 'Ember Latte', price: 525, img: 'latte-cup.jpg', desc: 'Wildflower honey and smoked salt.' },
  { id: 'espresso', cat: 'Espresso', name: 'House Espresso', price: 325, img: 'espresso.jpg', desc: 'Ember blend: cocoa, cherry, toffee.' },
  { id: 'croissant', cat: 'Bakery', name: 'Butter Croissant', price: 375, img: 'croissant.jpg', desc: 'Laminated over three days.' },
  { id: 'bake-box', cat: 'Bakery', name: 'The Bake Box', price: 900, img: 'pastry.jpg', desc: 'Two croissants, a cinnamon knot and a flat white.' },
  { id: 'beans', cat: 'Beans', name: 'Ember Beans 250g', price: 1800, img: 'beans.jpg', desc: 'Our house roast, whole bean.' },
]

export const locations = [
  { id: 'pearl', name: 'Pearl District', address: '12 Roaster Lane', hours: 'Weekdays 7am to 9pm, weekends 8am to 10pm', img: 'interior.jpg', x: 30, y: 38 },
  { id: 'alberta', name: 'Alberta Arts', address: '2840 NE Alberta St', hours: 'Daily 7am to 7pm', img: 'cafe-alberta.jpg', x: 62, y: 22 },
  { id: 'hawthorne', name: 'Hawthorne', address: '3517 SE Hawthorne Blvd', hours: 'Daily 8am to 6pm', img: 'cafe-hawthorne.jpg', x: 70, y: 70 },
]

// Prices an order from the server's own menu; the client's prices are never trusted.
export function priceOrder(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) throw new Error('Order must have 1–50 lines')
  const lines = items.map(({ id, qty }) => {
    const item = menu.find(m => m.id === id)
    if (!item) throw new Error(`Unknown item: ${String(id).slice(0, 40)}`)
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw new Error('Quantity must be 1–20')
    return { id, name: item.name, qty, total: item.price * qty }
  })
  return { lines, total: lines.reduce((s, l) => s + l.total, 0) }
}
