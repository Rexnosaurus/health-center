"use server"

import { createAdminClient } from '@/lib/supabase/admin'
import { isAuthApiError } from '@supabase/supabase-js'

export async function createUser(email: string, password: string) {
	const admin = createAdminClient()

	const { data, error } = await admin.auth.admin.createUser({
		email,
		password,
		email_confirm: true
	})

	if (error) {
        
		if(isAuthApiError(error)) {
            
			error.code === "email_exists" && console.log("This email already exists.");
		}
	}

	return data.user
}