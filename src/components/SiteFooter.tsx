export default function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-ink/8 bg-moss text-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌿</span>
            <span className="font-display text-2xl font-semibold">Флёр</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-paper/70">
            Студия авторской флористики. Свежие цветы, ручная сборка и доставка
            по городу в день заказа.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-paper/60">
            Контакты
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-paper/80">
            <li>+7 800 123-45-67</li>
            <li>hello@fleur.example</li>
            <li>Ежедневно 8:00 — 22:00</li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-wide text-paper/60">
            Разделы
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-paper/80">
            <li><a href="/catalog" className="hover:text-terra-light">Каталог</a></li>
            <li><a href="/cart" className="hover:text-terra-light">Корзина</a></li>
            <li><a href="/admin" className="hover:text-terra-light">Панель управления</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10 py-5 text-center text-xs text-paper/50">
        © {new Date().getFullYear()} Флёр. Демонстрационный проект.
      </div>
    </footer>
  );
}
