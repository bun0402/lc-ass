import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, getAuthUser, cors, err } from '../_utils'
import { consultations, las } from '../../src/lib/schema'
import { eq, sql } from 'drizzle-orm'
import { v4 as uuidv4 } from 'uuid'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()

  const db = getDB()

  // GET /api/consultations?type=stats|dashboard
  if (req.method === 'GET') {
    const type = req.query.type as string
    const user = await getAuthUser(req)

    if (type === 'stats') {
      const all = await db.select().from(consultations)
      const today = new Date(); today.setHours(0, 0, 0, 0)
      return res.json({
        waiting: all.filter(c => c.status === 'waiting').length,
        in_progress: all.filter(c => c.status === 'in_progress').length,
        completed_today: all.filter(c => c.status === 'completed' && c.completedAt && new Date(c.completedAt) >= today).length,
      })
    }

    if (type === 'dashboard') {
      const active = await db.select({ c: consultations, la: las })
        .from(consultations)
        .leftJoin(las, eq(consultations.assignedLaId, las.id))
        .where(sql`${consultations.status} IN ('waiting','in_progress')`)
        .orderBy(consultations.createdAt)
      const today = new Date(); today.setHours(0, 0, 0, 0)
      const done = await db.select().from(consultations)
        .where(sql`status = 'completed' AND completed_at >= ${today.toISOString()}`)
      return res.json({
        waiting: active.filter(r => r.c.status === 'waiting').map(r => ({ ...r.c, la: r.la })),
        in_progress: active.filter(r => r.c.status === 'in_progress').map(r => ({ ...r.c, la: r.la })),
        completed_count: done.length,
      })
    }

    // Full list - LA/admin only
    if (!user || (user.role !== 'la' && user.role !== 'admin')) return err(res, 403, 'Forbidden')
    const all = await db.select({ c: consultations, la: las })
      .from(consultations)
      .leftJoin(las, eq(consultations.assignedLaId, las.id))
      .orderBy(sql`${consultations.created_at} DESC`)
    return res.json(all.map(r => ({ ...r.c, la: r.la })))
  }

  // POST - public (student submit)
  if (req.method === 'POST') {
    const { studentName, faculty, location, category, detail } = req.body
    if (!studentName || !faculty || !location || !category) return err(res, 400, '必須項目を入力してください')
    const [c] = await db.insert(consultations).values({
      studentName, faculty, location, category, detail: detail || '',
    }).returning()
    return res.json({ id: c.id, receiptNumber: c.id.slice(0, 8).toUpperCase() })
  }

  return err(res, 405, 'Method not allowed')
}
