import * as XLSX from 'xlsx';
import type { Order, Sale, Product } from '@/types';

export function exportOrdersToCSV(orders: Order[]) {
  const data = orders.map((order) => ({
    'ID заказа': order.id,
    'Клиент': order.customerName,
    'Телефон': order.phone,
    'Адрес': order.address,
    'Дата заказа': new Date(order.createdAt).toLocaleDateString('ru-RU'),
    'Дата доставки': order.deliveryDate,
    'Статус': order.status,
    'Сумма (₽)': order.total,
    'Товаров': order.items?.length || 0,
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);

  return {
    content: csv,
    filename: `orders_${new Date().toISOString().split('T')[0]}.csv`,
  };
}

export function exportOrdersToExcel(orders: Order[]) {
  const orderData = orders.map((order) => ({
    'ID заказа': order.id,
    'Клиент': order.customerName,
    'Телефон': order.phone,
    'Адрес': order.address,
    'Дата заказа': new Date(order.createdAt).toLocaleDateString('ru-RU'),
    'Дата доставки': order.deliveryDate || '-',
    'Статус': order.status,
    'Сумма (₽)': order.total,
    'Товаров': order.items?.length || 0,
    'Комментарий': order.comment || '-',
  }));

  const detailsData = orders.flatMap((order) =>
    order.items?.map((item) => ({
      'ID заказа': order.id,
      'Товар': item.productName,
      'Цена (₽)': item.price,
      'Кол-во': item.qty,
      'Сумма (₽)': item.price * item.qty,
    })) || []
  );

  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.json_to_sheet(orderData);
  const ws2 = XLSX.utils.json_to_sheet(detailsData);

  ws1['!cols'] = [
    { wch: 10 },
    { wch: 20 },
    { wch: 15 },
    { wch: 30 },
    { wch: 15 },
    { wch: 15 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 20 },
  ];

  ws2['!cols'] = [{ wch: 10 }, { wch: 25 }, { wch: 12 }, { wch: 8 }, { wch: 12 }];

  XLSX.utils.book_append_sheet(wb, ws1, 'Заказы');
  XLSX.utils.book_append_sheet(wb, ws2, 'Товары');

  const filename = `orders_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}

export function exportSalesToCSV(sales: Sale[]) {
  const data = sales.map((sale) => ({
    'ID продажи': sale.id,
    'Дата': new Date(sale.createdAt).toLocaleDateString('ru-RU'),
    'Время': new Date(sale.createdAt).toLocaleTimeString('ru-RU'),
    'Кассир': sale.cashier,
    'Сумма (₽)': sale.total,
    'Скидка (₽)': sale.discount,
    'К оплате (₽)': sale.total - sale.discount,
    'Метод оплаты': sale.paymentMethod === 'cash' ? 'Наличные' : 'Карта',
    'Товаров': sale.items?.length || 0,
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);

  return {
    content: csv,
    filename: `sales_${new Date().toISOString().split('T')[0]}.csv`,
  };
}

export function exportSalesToExcel(sales: Sale[]) {
  const salesData = sales.map((sale) => ({
    'ID продажи': sale.id,
    'Дата': new Date(sale.createdAt).toLocaleDateString('ru-RU'),
    'Время': new Date(sale.createdAt).toLocaleTimeString('ru-RU'),
    'Кассир': sale.cashier,
    'Сумма (₽)': sale.total,
    'Скидка (₽)': sale.discount,
    'К оплате (₽)': sale.total - sale.discount,
    'Метод оплаты': sale.paymentMethod === 'cash' ? 'Наличные' : 'Карта',
  }));

  const detailsData = sales.flatMap((sale) =>
    sale.items?.map((item) => ({
      'ID продажи': sale.id,
      'Товар': item.productName,
      'Цена (₽)': item.price,
      'Кол-во': item.qty,
      'Сумма (₽)': item.price * item.qty,
    })) || []
  );

  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.json_to_sheet(salesData);
  const ws2 = XLSX.utils.json_to_sheet(detailsData);

  ws1['!cols'] = [
    { wch: 10 },
    { wch: 12 },
    { wch: 10 },
    { wch: 15 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
  ];

  ws2['!cols'] = [{ wch: 10 }, { wch: 25 }, { wch: 12 }, { wch: 8 }, { wch: 12 }];

  XLSX.utils.book_append_sheet(wb, ws1, 'Продажи');
  XLSX.utils.book_append_sheet(wb, ws2, 'Товары');

  const filename = `sales_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}

export function exportProductsToCSV(products: Product[]) {
  const data = products.map((product) => ({
    'ID': product.id,
    'Название': product.name,
    'Категория': product.category?.name || '-',
    'Цена (₽)': product.price,
    'Закупка (₽)': product.costPrice,
    'Прибыль (₽)': product.price - product.costPrice,
    'Остаток': product.stock,
    'На витрине': product.active ? 'Да' : 'Нет',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(ws);

  return {
    content: csv,
    filename: `products_${new Date().toISOString().split('T')[0]}.csv`,
  };
}

export function exportProductsToExcel(products: Product[]) {
  const data = products.map((product) => ({
    'ID': product.id,
    'Название': product.name,
    'Описание': product.description || '-',
    'Категория': product.category?.name || '-',
    'Цена продажи (₽)': product.price,
    'Закупочная цена (₽)': product.costPrice,
    'Прибыль на шт (₽)': product.price - product.costPrice,
    'Остаток': product.stock,
    'На витрине': product.active ? 'Да' : 'Нет',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = [
    { wch: 6 },
    { wch: 20 },
    { wch: 30 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
    { wch: 10 },
    { wch: 10 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Товары');

  const filename = `products_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}

// Helper function to trigger CSV download
export function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
