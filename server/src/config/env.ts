const REQUIRED = ['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','SUPABASE_JWT_SECRET','CLIENT_ORIGIN'] as const

export function validateEnv() {
  const missing = REQUIRED.filter((k) => !process.env[k])
  if (missing.length > 0) {
    console.error('❌  Missing env vars:')
    missing.forEach((k) => console.error(`   - ${k}`))
    process.exit(1)
  }
}
