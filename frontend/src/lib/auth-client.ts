// src/lib/auth-client.ts
import { createAuthClient } from 'better-auth/react'
import { inferAdditionalFields } from 'better-auth/client/plugins'

export const authClient = createAuthClient({
  baseURL: import.meta.env.VITE_API_BASE_URL + '/api/auth',
  fetchOptions: { credentials: 'include' },
  plugins: [
    inferAdditionalFields({
      user: {
        accountType: { type: 'string' },
        phone: { type: 'string', input: false },
        address: { type: 'string', input: false },
      },
    }),
  ],
})
