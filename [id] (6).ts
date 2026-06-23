import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, getAuthUser, cors, err } from '../../_utils'
import { consultations } from '../../../src/lib/schema'
import { eq } from 'drizzle-orm'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()

  const user = await getAuthUser(req)
  if (!user || (user.role !== 'la' && user.role !== 'admin')) return err(res, 403, 'Forbidden')

  const db = getDB()
  const id = req.query.id as string
  const action = req.query.action as string

  if (req.method !== 'PATCH') return err(res, 405, 'Method not allowed')

  if (action === 'accept') {
    const { laId } = req.body
    const [c] = await db.update(consultations)
      .set({ status: 'in_progress', assignedLaId: laId, updatedAt: new Date() })
      .where(eq(consultations.id, id)).returning()
    return res.json(c)
  }

  if (action === 'complete') {
    const [existing] = await db.select().from(consultations).where(eq(consultations.id, id))
    const token = existing?.ratingToken
    const [c] = await db.update(consultations)
      .set({ status: 'completed', completedAt: new Date(), updatedAt: new Date() })
      .where(eq(consultations.id, id)).returning()
    const ratingUrl = `${process.env.VITE_APP_URL || ''}/rate/${token}`
    return res.json({ ...c, ratingUrl })
  }

  if (action === 'cancel') {
    const [c] = await db.update(consultations)
      .set({ status: 'cancelled', updatedAt: new Date() })
      .where(eq(consultations.id, id)).returning()
    return res.json(c)
  }

  return err(res, 400, 'Invalid action')
}
