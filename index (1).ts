import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDB, getAdminClient, getAuthUser, cors, err } from '../_utils'
import { users, ratings, las } from '../../src/lib/schema'
import { eq, desc } from 'drizzle-orm'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res)
  if (req.method === 'OPTIONS') return res.status(200).end()

  const db = getDB()

  // POST /api/users - Supabase Auth webhook (upsert on login)
  if (req.method === 'POST') {
    const token = req.headers.authorization?.replace('Bearer ', '')
    if (!token) return err(res, 401, 'Unauthorized')
    const supabase = getAdminClient()
    const { data: { user }, error } = await supabase.auth.getUser(token)
    if (error || !user) return err(res, 401, 'Invalid token')
    let [dbUser] = await db.select().from(users).where(eq(users.id, user.id))
    if (!dbUser) {
      const name = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Unknown';
      [dbUser] = await db.insert(users).values({ id: user.id, email: user.email!, name, role: 'user', lastLoginAt: new Date() }).returning()
    } else {
      await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id))
    }
    return res.json({ id: dbUser.id, email: dbUser.email, name: dbUser.name, role: dbUser.role, laId: dbUser.laId })
  }

  const authUser = await getAuthUser(req)

  // GET /api/users?type=me
  if (req.method === 'GET' && req.query.type === 'me') {
    if (!authUser) return err(res, 401, 'Unauthorized')
    return res.json(authUser)
  }

  // GET /api/users?type=ratings-all (admin)
  if (req.method === 'GET' && req.query.type === 'ratings-all') {
    if (!authUser || authUser.role !== 'admin') return err(res, 403, 'Forbidden')
    const all = await db.select({ r: ratings, la: las })
      .from(ratings).innerJoin(las, eq(ratings.laId, las.id))
      .orderBy(desc(ratings.createdAt))
    return res.json(all.map(row => ({ ...row.r, laName: row.la.name, laMajor: row.la.major })))
  }

  // GET /api/users (admin: all users)
  if (req.method === 'GET') {
    if (!authUser || authUser.role !== 'admin') return err(res, 403, 'Forbidden')
    const all = await db.select({ id: users.id, email: users.email, name: users.name, role: users.role, laId: users.laId, lastLoginAt: users.lastLoginAt }).from(users).orderBy(desc(users.lastLoginAt))
    return res.json(all)
  }

  return err(res, 405, 'Method not allowed')
}
