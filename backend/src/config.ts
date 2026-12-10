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

// Один точный origin или несколько origin через запятую.
// Например: https://task-tracker.onrender.com,http://localhost:5173
const frontendOrigins = requiredEnv('FRONTEND_ORIGIN')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

if (frontendOrigins.length === 0) {
  throw new Error('FRONTEND_ORIGIN должен содержать хотя бы один origin')
}

for (const origin of frontendOrigins) {
  try {
    const parsed = new URL(origin)
    if (parsed.origin !== origin || (parsed.protocol !== 'https:' && parsed.protocol !== 'http:')) {
      throw new Error('origin must not include a path or trailing slash')
    }
  } catch {
    throw new Error(
      `Некорректный FRONTEND_ORIGIN: ${origin}. Укажите origin без пути и завершающего слеша`,
    )
  }
}

const rawPort = process.env.PORT?.trim() || '3000'
const port = Number(rawPort)
const host = process.env.HOST?.trim() || '0.0.0.0'

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT должен быть целым числом от 1 до 65535')
}

if (!host) {
  throw new Error('HOST не должен быть пустым')
}

export const config = {
  supabaseUrl,
  supabasePublishableKey: requiredEnv('SUPABASE_PUBLISHABLE_KEY'),
  frontendOrigins,
  port,
  host,
  timeZone: 'Europe/Chisinau',
}
