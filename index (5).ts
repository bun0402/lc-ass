import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, cors, err } from '../../_utils'
import { consultations, ratings, las } from '../../../src/lib/schema'
import { eq } from 'drizzle-orm'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()

  const db = getDB()
  const token = req.query.token as string

  const rows = await db.select({ c: consultations, la: las })
    .from(consultations)
    .leftJoin(las, eq(consultations.assignedLaId, las.id))
    .where(eq(consultations.ratingToken, token))
  if (!rows.length) return err(res, 404, '評価リンクが無効です')
  const { c, la } = rows[0]

  if (req.method === 'GET') {
    return res.json({ submitted: c.ratingSubmitted, laName: la?.name, category: c.category })
  }

  if (req.method === 'POST') {
    if (c.ratingSubmitted) return err(res, 409, 'すでに評価済みです')
    if (!c.assignedLaId) return err(res, 400, '担当LAが設定されていません')
    const { stars, comment } = req.body
    if (!stars || stars < 1 || stars > 5) return err(res, 400, '星評価は1〜5で入力してください')
    await db.insert(ratings).values({
      consultationId: c.id, laId: c.assignedLaId,
      stars: parseInt(String(stars)), comment: comment || '',
    })
    await db.update(consultations).set({ ratingSubmitted: true }).where(eq(consultations.id, c.id))
    return res.json({ success: true })
  }

  return err(res, 405, 'Method not allowed')
}
