export type ApiErrorPayload = {
  code?: string
  message?: string
  fields?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields?: Record<string, string>

  constructor(
    status: number,
    code: string,
    message: string,
    fields?: Record<string, string>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL

export async function apiFetch<T>(
  path: string,
  accessToken: string,
  init: RequestInit = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new Error('Не задан адрес Node API в VITE_API_BASE_URL')
  }

  const headers = new Headers(init.headers)
  headers.set('Content-Type', 'application/json')
  headers.set('Authorization', `Bearer ${accessToken}`)

  const response = await fetch(
    `${apiBaseUrl.replace(/\/+$/, '')}${path}`,
    { ...init, headers },
  )
  const payload = await response.json().catch(() => null) as
    | { data?: T; error?: ApiErrorPayload }
    | null

  if (!response.ok) {
    const message = response.status === 401
      ? 'Сессия истекла или недействительна. Войдите снова и повторите действие.'
      : payload?.error?.message ?? `Ошибка API: ${response.status}`
    throw new ApiError(
      response.status,
      payload?.error?.code ?? 'API_ERROR',
      message,
      payload?.error?.fields,
    )
  }

  if (!payload || !('data' in payload)) {
    throw new Error('API вернул ответ в неизвестном формате')
  }
  return payload.data as T
}
