"use server"

import { createAdminClient } from '@/lib/supabase/admin'

export async function createUser(email: string, password: string) {
  const admin = createAdminClient()

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  })

  if (error) throw error
  return data.user
}