import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, getAuthUser, cors, err } from '../../_utils'
import { las } from '../../../src/lib/schema'
import { eq } from 'drizzle-orm'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()
  const user = await getAuthUser(req)
  if (!user || user.role !== 'admin') return err(res, 403, 'Forbidden')
  const db = getDB()
  const id = req.query.id as string

  if (req.method === 'PUT') {
    const { name, major, expertise, bio, active } = req.body
    const [la] = await db.update(las).set({ name, major, expertise, bio, active }).where(eq(las.id, id)).returning()
    return res.json(la)
  }
  if (req.method === 'DELETE') {
    await db.delete(las).where(eq(las.id, id))
    return res.json({ success: true })
  }
  return err(res, 405, 'Method not allowed')
}
