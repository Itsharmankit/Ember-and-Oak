// Vercel function: the same data the Express server serves locally.
import { menu } from '../data.js'
export default { fetch: () => Response.json(menu) }
