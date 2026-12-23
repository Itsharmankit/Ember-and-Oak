// Pickup times, shared by the order page and the API so both offer and accept the same slots.
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const clock = d => `${d.getUTCHours() % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${d.getUTCHours() < 12 ? 'am' : 'pm'}`

export const prepMinutes = lines => 8 + lines * 2

// Portland wall-clock time held in a UTC date, so slots are right wherever the customer or server is.
function portland(now) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now)
  const p = Object.fromEntries(parts.map(x => [x.type, Number(x.value)]))
  return new Date(Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute))
}

// Every 15 minutes until closing today, or tomorrow's times when today has none left.
// `label` is for choosing now; `ready` names the day, so it still reads right on the confirmation later.
export function pickupSlots(cafe, lines, now = new Date()) {
  const wall = portland(now)
  const ready = wall.getTime() + prepMinutes(lines) * 60000
  for (const day of [0, 1]) {
    const date = new Date(Date.UTC(wall.getUTCFullYear(), wall.getUTCMonth(), wall.getUTCDate() + day))
    const [open, close] = cafe.open[[0, 6].includes(date.getUTCDay()) ? 1 : 0].map(h => date.getTime() + h * 3600000)
    const slots = []
    if (day === 0 && wall.getTime() >= open && ready < close) slots.push({ value: 'asap', label: `As soon as possible, ${prepMinutes(lines)} min`, ready: `Ready around ${clock(new Date(ready))}` })
    for (let t = Math.max(open, Math.ceil(ready / 900000) * 900000); t < close; t += 900000) {
      const d = new Date(t)
      slots.push({ value: d.toISOString().slice(0, 16), label: `${day ? 'Tomorrow' : 'Today'}, ${clock(d)}`, ready: `Ready ${days[d.getUTCDay()]} at ${clock(d)}` })
    }
    if (slots.length) return slots
  }
  return []
}
