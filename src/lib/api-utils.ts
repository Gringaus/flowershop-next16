import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { logger } from './logger';

type ResponseData<T> = {
  success: true;
  data: T;
} | {
  success: false;
  error: string;
  details?: string;
};

export function success<T>(data: T): NextResponse<ResponseData<T>> {
  return NextResponse.json({ success: true, data });
}

export function error(message: string, details?: string, status = 400): NextResponse<ResponseData<never>> {
  logger.warn(`API Error: ${message}`, details);
  return NextResponse.json(
    { success: false, error: message, details },
    { status }
  );
}

export function handleZodError(err: ZodError) {
  const message = (err as any).errors
    .map((e: any) => `${e.path.join('.')}: ${e.message}`)
    .join('; ');
  return error('Валидация не прошла', message, 400);
}

export function handleServerError(err: unknown) {
  logger.error('Server error:', err);
  const message = err instanceof Error ? err.message : 'Unknown error';
  return error('Внутренняя ошибка сервера', message, 500);
}

export async function validateAndRespond<T>(
  validator: (data: unknown) => T,
  data: unknown,
  onSuccess: (validated: T) => Promise<NextResponse>
) {
  try {
    const validated = validator(data);
    return await onSuccess(validated);
  } catch (err) {
    if (err instanceof ZodError) {
      return handleZodError(err);
    }
    return handleServerError(err);
  }
}
