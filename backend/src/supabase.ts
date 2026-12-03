import { createClient } from '@supabase/supabase-js'
import { config } from './config.js'
import { HttpError } from './http-error.js'
export { HttpError } from './http-error.js'

const authOptions = {
  autoRefreshToken: false,
  persistSession: false,
  detectSessionInUrl: false,
}

// Этот клиент используется только для проверки явно переданного JWT через getUser.
export const authClient = createClient(
  config.supabaseUrl,
  config.supabasePublishableKey,
  { auth: authOptions },
)

// Данные каждого пользователя обслуживаются отдельным клиентом конкретного HTTP-запроса.
export function createUserClient(token: string) {
  return createClient(
    config.supabaseUrl,
    config.supabasePublishableKey,
    {
      accessToken: async () => token,
      auth: authOptions,
    },
  )
}

type SupabaseErrorShape = {
  code?: unknown
  message?: unknown
}

export function mapSupabaseError(error: unknown): HttpError {
  if (error instanceof HttpError) return error

  const candidate = error as SupabaseErrorShape | null
  const code = typeof candidate?.code === 'string' ? candidate.code : ''

  if (code === '23505') {
    return new HttpError(
      409,
      'CONFLICT',
      'Запись конфликтует с уже существующими уникальными данными',
    )
  }

  if (['23503', '23514', '23502', '22P02'].includes(code)) {
    return new HttpError(
      400,
      'VALIDATION_ERROR',
      'Проверьте значения полей и существование выбранного тега',
    )
  }

  if (code === '42501' || code === 'PGRST116') {
    return new HttpError(
      404,
      'NOT_FOUND',
      'Объект не найден или недоступен',
    )
  }

  return new HttpError(500, 'INTERNAL_ERROR', 'Ошибка сервера')
}
