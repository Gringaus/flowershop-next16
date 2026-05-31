'use client';

import { useState, useRef } from 'react';
import { Toast } from './Toast';

interface ImageUploadProps {
  onSuccess: (url: string) => void;
  currentImageUrl?: string;
}

export function ImageUpload({ onSuccess, currentImageUrl }: ImageUploadProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Проверка типа
    if (!file.type.startsWith('image/')) {
      setToastMessage('✕ Допускаются только изображения');
      setShowToast(true);
      return;
    }

    // Проверка размера
    if (file.size > 5 * 1024 * 1024) {
      setToastMessage('✕ Файл слишком большой (макс 5MB)');
      setShowToast(true);
      return;
    }

    // Показать превью
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Загрузить файл
    setIsLoading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Ошибка при загрузке');
      }

      onSuccess(data.url);
      setToastMessage(`✓ Изображение загружено`);
      setShowToast(true);

      // Очистить input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setToastMessage(`✕ ${msg}`);
      setShowToast(true);
      setPreview(currentImageUrl || null);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="space-y-2">
        {preview && (
          <div className="relative h-32 w-32 overflow-hidden rounded-lg border border-ink/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="preview" className="h-full w-full object-cover" />
          </div>
        )}

        <div className="flex gap-2">
          <label className="relative cursor-pointer">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isLoading}
              className="hidden"
            />
            <span className="inline-block rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm font-medium text-ink transition hover:bg-ink/5 disabled:opacity-50 disabled:cursor-not-allowed">
              {isLoading ? '⏳ Загружаю...' : '📷 Выбрать'}
            </span>
          </label>

          {preview && preview !== currentImageUrl && (
            <button
              onClick={() => {
                setPreview(currentImageUrl || null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
              disabled={isLoading}
              className="rounded-lg border border-ink/20 bg-paper px-3 py-2 text-sm font-medium text-ink/60 transition hover:bg-ink/5 disabled:opacity-50"
            >
              Отмена
            </button>
          )}
        </div>

        <p className="text-xs text-ink/50">
          Макс размер: 5MB • Форматы: JPG, PNG, WebP
        </p>
      </div>

      {showToast && (
        <Toast
          message={toastMessage}
          type={toastMessage.includes('✕') ? 'error' : 'success'}
          onClose={() => setShowToast(false)}
        />
      )}
    </>
  );
}
