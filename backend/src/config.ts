function requiredEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`Не задана обязательная переменная окружения ${name}`)
  }
  return value
}

const supabaseUrl = requiredEnv('SUPABASE_URL')
try {
  const parsed = new URL(supabaseUrl)
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('unsupported protocol')
  }
} catch {
  throw new Error('SUPABASE_URL должен содержать корректный HTTP(S) URL')
}

export const config = {
  supabaseUrl,
  supabasePublishableKey: requiredEnv('SUPABASE_PUBLISHABLE_KEY'),
  frontendOrigin: process.env.FRONTEND_ORIGIN?.trim() || 'http://localhost:5173',
  port: Number(process.env.PORT ?? 3000),
  timeZone: 'Europe/Chisinau',
}

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error('PORT должен быть целым числом от 1 до 65535')
}
