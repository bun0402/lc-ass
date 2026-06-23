import { createClient } from '@supabase/supabase-js'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import * as schema from '../src/lib/schema'

export function getDB() {
  const client = postgres(process.env.DATABASE_URL!, { ssl: 'require', max: 1 })
  return drizzle(client, { schema })
}

export function getAdminClient() {
  return createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

export async function getAuthUser(req: VercelRequest) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return null
  const supabase = getAdminClient()
  const { data: { user }, error } = await supabase.auth.getUser(token)
  if (error || !user) return null
  const db = getDB()
  const { users } = schema
  const { eq } = await import('drizzle-orm')
  const [dbUser] = await db.select().from(users).where(eq(users.id, user.id))
  return dbUser || null
}

export function cors(res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,PUT,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization')
}

export function err(res: VercelResponse, status: number, message: string) {
  return res.status(status).json({ error: message })
}
