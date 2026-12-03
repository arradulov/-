import { HttpErrorResponse } from '@angular/common/http';
import { FlightStatus } from '../models';

export function apiError(error: HttpErrorResponse): string {
  if (error.status === 0 || error.status === 502 || error.status === 504) {
    return 'Сервер недоступен. Запустите Web API с профилем https (порт 7119) и повторите запрос.';
  }
  if (error.status === 401) return 'Войдите в аккаунт или повторите вход: срок действия токена истёк.';
  if (error.status === 403) return 'Для этого действия нужна роль администратора.';
  if (typeof error.error === 'string' && error.error.trim()) return error.error;
  if (error.error?.errors) {
    return Object.values(error.error.errors).flat().join(' ');
  }
  if (error.status === 404) return 'Запись не найдена.';
  return 'Не удалось выполнить запрос. Попробуйте ещё раз.';
}

export function sortItems<T>(items: T[], key: keyof T, direction: number): T[] {
  return [...items].sort((a, b) => {
    const first = a[key];
    const second = b[key];
    const result = typeof first === 'number' && typeof second === 'number'
      ? first - second
      : String(first).localeCompare(String(second), 'ru', { numeric: true });
    return result * direction;
  });
}

export function statusLabel(status?: FlightStatus): string {
  return status === 'InProgress' ? 'В полёте'
    : status === 'Completed' ? 'Завершён' : status === 'Cancelled' ? 'Отменён' : 'Завершён';
}
