'use client';

import { useState } from 'react';
import { Toast } from './Toast';
import {
  exportOrdersToCSV,
  exportOrdersToExcel,
  exportSalesToCSV,
  exportSalesToExcel,
  exportProductsToCSV,
  exportProductsToExcel,
  downloadCSV,
} from '@/lib/export';
import type { Order, Sale, Product } from '@/types';

interface ExportButtonsProps {
  type: 'orders' | 'sales' | 'products';
  data: Order[] | Sale[] | Product[];
  disabled?: boolean;
}

export function ExportButtons({ type, data, disabled = false }: ExportButtonsProps) {
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const handleExportCSV = () => {
    try {
      let result;

      if (type === 'orders') {
        result = exportOrdersToCSV(data as Order[]);
        downloadCSV(result.content, result.filename);
      } else if (type === 'sales') {
        result = exportSalesToCSV(data as Sale[]);
        downloadCSV(result.content, result.filename);
      } else {
        result = exportProductsToCSV(data as Product[]);
        downloadCSV(result.content, result.filename);
      }

      setToastMessage(`✓ Экспортировано в CSV (${data.length} строк)`);
      setShowToast(true);
    } catch (err) {
      setToastMessage('✕ Ошибка при экспорте');
      setShowToast(true);
    }
  };

  const handleExportExcel = () => {
    try {
      if (type === 'orders') {
        exportOrdersToExcel(data as Order[]);
      } else if (type === 'sales') {
        exportSalesToExcel(data as Sale[]);
      } else {
        exportProductsToExcel(data as Product[]);
      }

      setToastMessage(`✓ Экспортировано в Excel (${data.length} строк)`);
      setShowToast(true);
    } catch (err) {
      setToastMessage('✕ Ошибка при экспорте');
      setShowToast(true);
    }
  };

  const labels = {
    orders: 'Заказы',
    sales: 'Продажи',
    products: 'Товары',
  };

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleExportCSV}
          disabled={disabled || data.length === 0}
          className="btn-ghost text-sm"
          title={`Экспортировать ${labels[type].toLowerCase()} в CSV`}
        >
          📥 CSV
        </button>
        <button
          onClick={handleExportExcel}
          disabled={disabled || data.length === 0}
          className="btn-ghost text-sm"
          title={`Экспортировать ${labels[type].toLowerCase()} в Excel`}
        >
          📊 Excel
        </button>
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
