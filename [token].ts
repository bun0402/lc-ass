import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, getAuthUser, cors, err } from '../../_utils'
import { users } from '../../../src/lib/schema'
import { eq } from 'drizzle-orm'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()
  const authUser = await getAuthUser(req)
  if (!authUser || authUser.role !== 'admin') return err(res, 403, 'Forbidden')
  const db = getDB()
  const id = req.query.id as string

  if (req.method === 'PATCH') {
    const { role, laId } = req.body
    if (role === 'la' && !laId) return err(res, 400, 'LAロール変更時はLAレコードの選択が必須です')
    const [u] = await db.update(users).set({ role, laId: role === 'la' ? laId : null }).where(eq(users.id, id)).returning()
    return res.json(u)
  }

  return err(res, 405, 'Method not allowed')
}
