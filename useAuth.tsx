import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, getAuthUser, cors, err } from '../../_utils'
import { shifts, shiftAssignments } from '../../../src/lib/schema'
import { eq } from 'drizzle-orm'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()
  const user = await getAuthUser(req)
  if (!user || user.role !== 'admin') return err(res, 403, 'Forbidden')
  const db = getDB()
  const id = req.query.id as string
  const action = req.query.action as string

  if (req.method === 'PATCH' && action === 'toggle') {
    const [cur] = await db.select().from(shifts).where(eq(shifts.id, id))
    const [s] = await db.update(shifts).set({ isActive: !cur.isActive }).where(eq(shifts.id, id)).returning()
    return res.json(s)
  }

  if (req.method === 'POST' && action === 'assign') {
    const { laIds } = req.body
    if (laIds.length > 3) return err(res, 400, '最大3名まで割り当て可能です')
    await db.delete(shiftAssignments).where(eq(shiftAssignments.shiftId, id))
    if (laIds.length > 0) {
      await db.insert(shiftAssignments).values(laIds.map((laId: string) => ({ shiftId: id, laId })))
    }
    return res.json({ success: true })
  }

  if (req.method === 'DELETE') {
    await db.delete(shifts).where(eq(shifts.id, id))
    return res.json({ success: true })
  }

  return err(res, 405, 'Method not allowed')
}
