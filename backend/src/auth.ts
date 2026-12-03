import type { RequestHandler } from 'express'
import { HttpError } from './http-error.js'
import { authClient } from './supabase.js'

export type AuthContext = {
  token: string
  userId: string
}

export const requireUser: RequestHandler = (request, response, next) => {
  const header = request.get('authorization')
  const match = header?.match(/^Bearer\s+(.+)$/i)
  const token = match?.[1]?.trim()

  if (!token) {
    return next(new HttpError(401, 'UNAUTHORIZED', 'Требуется вход'))
  }

  void authClient.auth.getUser(token).then((result: {
    data: { user: { id: string } | null }
    error: unknown
  }) => {
    const { data, error } = result
    if (error || !data.user) {
      return next(
        new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна'),
      )
    }

    // Контекст хранится только в res.locals текущего HTTP-запроса.
    response.locals.auth = { token, userId: data.user.id } satisfies AuthContext
    return next()
  }).catch(() => {
    next(new HttpError(401, 'UNAUTHORIZED', 'Сессия недействительна'))
  })
}
