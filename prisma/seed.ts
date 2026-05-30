import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

async function main() {
  console.log('🌱 Очистка и наполнение базы...');

  // Чистим в правильном порядке (из-за внешних ключей)
  await prisma.saleItem.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  const categories = await Promise.all(
    [
      { name: 'Букеты', slug: 'bukety' },
      { name: 'Розы', slug: 'rozy' },
      { name: 'Композиции', slug: 'kompozitsii' },
      { name: 'Комнатные растения', slug: 'rasteniya' },
      { name: 'Свадебные', slug: 'svadebnye' },
    ].map((c) => prisma.category.create({ data: c }))
  );

  const catBy = (slug: string) => categories.find((c) => c.slug === slug)!.id;

  const products = [
    {
      name: 'Нежность',
      slug: 'nezhnost',
      description: 'Пионовидные розы, эустома и эвкалипт в крафтовой упаковке.',
      price: 4200, costPrice: 2100, stock: 12,
      imageUrl: img('photo-1561181286-d3fee7d55364'), categoryId: catBy('bukety'),
    },
    {
      name: 'Рассвет',
      slug: 'rassvet',
      description: 'Тёплый букет из кустовых роз и хлопка.',
      price: 3800, costPrice: 1900, stock: 8,
      imageUrl: img('photo-1487070183336-b863922373d4'), categoryId: catBy('bukety'),
    },
    {
      name: '51 красная роза',
      slug: '51-krasnaya-roza',
      description: 'Классические эквадорские розы 60 см, лента в тон.',
      price: 7900, costPrice: 4500, stock: 5,
      imageUrl: img('photo-1518895949257-7621c3c786d7'), categoryId: catBy('rozy'),
    },
    {
      name: '25 розовых роз',
      slug: '25-rozovyh-roz',
      description: 'Сорт «Pink Mondial», ароматные и крупные.',
      price: 4500, costPrice: 2400, stock: 9,
      imageUrl: img('photo-1490750967868-88aa4486c946'), categoryId: catBy('rozy'),
    },
    {
      name: 'Цветочная коробка «Прованс»',
      slug: 'box-provans',
      description: 'Лаванда, гипсофила и розы в шляпной коробке.',
      price: 5600, costPrice: 2800, stock: 6,
      imageUrl: img('photo-1563241527-3004b7be0ffd'), categoryId: catBy('kompozitsii'),
    },
    {
      name: 'Корзина «Изобилие»',
      slug: 'korzina-izobilie',
      description: 'Сезонные цветы в плетёной корзине с оазисом.',
      price: 6900, costPrice: 3500, stock: 4,
      imageUrl: img('photo-1508610048659-a06b669e3321'), categoryId: catBy('kompozitsii'),
    },
    {
      name: 'Орхидея Фаленопсис',
      slug: 'orhideya-falenopsis',
      description: 'Цветущее растение в кашпо, 2 ветки.',
      price: 2400, costPrice: 1100, stock: 15,
      imageUrl: img('photo-1567748157439-651aca2ff064'), categoryId: catBy('rasteniya'),
    },
    {
      name: 'Монстера в кашпо',
      slug: 'monstera',
      description: 'Зелёное растение для дома и офиса, высота 60 см.',
      price: 3200, costPrice: 1600, stock: 7,
      imageUrl: img('photo-1614594975525-e45190c55d0b'), categoryId: catBy('rasteniya'),
    },
    {
      name: 'Свадебный букет «Белый сад»',
      slug: 'svadebnyy-belyy-sad',
      description: 'Пионы, ранункулюсы и фрезия в пастельной гамме.',
      price: 8500, costPrice: 4800, stock: 3,
      imageUrl: img('photo-1519225421980-715cb0215aed'), categoryId: catBy('svadebnye'),
    },
    {
      name: 'Тюльпаны 25 шт',
      slug: 'tyulpany-25',
      description: 'Весенние тюльпаны микс, упаковка крафт.',
      price: 2900, costPrice: 1300, stock: 20,
      imageUrl: img('photo-1520763185298-1b434c919102'), categoryId: catBy('bukety'),
    },
    {
      name: 'Букет невесты «Пудра»',
      slug: 'buket-nevesty-pudra',
      description: 'Нежные оттенки, каскадная форма.',
      price: 7600, costPrice: 4200, stock: 2,
      imageUrl: img('photo-1525310072745-f49212b5ac6d'), categoryId: catBy('svadebnye'),
    },
    {
      name: 'Гортензии «Облако»',
      slug: 'gortenzii-oblako',
      description: 'Пышные синие гортензии, 5 веток.',
      price: 5200, costPrice: 2700, stock: 6,
      imageUrl: img('photo-1597848212624-e19f6d40a943'), categoryId: catBy('kompozitsii'),
    },
  ];

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  const allProducts = await prisma.product.findMany();
  const find = (slug: string) => allProducts.find((p) => p.slug === slug)!;

  // Пример онлайн-заказа
  const p1 = find('nezhnost');
  const p2 = find('orhideya-falenopsis');
  await prisma.order.create({
    data: {
      customerName: 'Анна Смирнова',
      phone: '+7 916 123-45-67',
      address: 'г. Москва, ул. Тверская, д. 10, кв. 5',
      comment: 'Доставить к 14:00',
      deliveryDate: '2026-05-31',
      status: 'new',
      total: p1.price + p2.price,
      items: {
        create: [
          { productId: p1.id, productName: p1.name, price: p1.price, qty: 1 },
          { productId: p2.id, productName: p2.name, price: p2.price, qty: 1 },
        ],
      },
    },
  });

  // Пример продажи через кассу (за «вчера»)
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const ps = find('tyulpany-25');
  await prisma.sale.create({
    data: {
      total: ps.price * 2,
      discount: 0,
      paymentMethod: 'card',
      cashier: 'Мария',
      createdAt: yesterday,
      items: {
        create: [{ productId: ps.id, productName: ps.name, price: ps.price, qty: 2 }],
      },
    },
  });

  console.log(`✅ Готово: ${categories.length} категорий, ${products.length} товаров.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
