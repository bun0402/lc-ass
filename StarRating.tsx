import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, getAuthUser, cors, err } from '../_utils'
import { shifts, shiftAssignments, las } from '../../src/lib/schema'
import { eq } from 'drizzle-orm'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()
  const user = await getAuthUser(req)
  if (!user || user.role !== 'admin') return err(res, 403, 'Forbidden')
  const db = getDB()

  if (req.method === 'GET') {
    const all = await db.select().from(shifts).orderBy(shifts.createdAt)
    const assignments = await db.select({ sa: shiftAssignments, la: las })
      .from(shiftAssignments).innerJoin(las, eq(shiftAssignments.laId, las.id))
    const aMap = new Map<string, typeof las.$inferSelect[]>()
    for (const { sa, la } of assignments) {
      if (!aMap.has(sa.shiftId)) aMap.set(sa.shiftId, [])
      aMap.get(sa.shiftId)!.push(la)
    }
    return res.json(all.map(s => ({ ...s, assignedLas: aMap.get(s.id) || [] })))
  }

  if (req.method === 'POST') {
    const { name, type, startDate, endDate } = req.body
    const [s] = await db.insert(shifts).values({ name, type, startDate: new Date(startDate), endDate: new Date(endDate) }).returning()
    return res.json(s)
  }

  return err(res, 405, 'Method not allowed')
}
