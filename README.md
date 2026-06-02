# Discover Abkhazia

React + Vite сайт с картой красивых мест Абхазии, фильтрами по категориям, списком локаций и карточкой выбранного места.

## Технологии

- React
- Vite
- Supabase
- Leaflet + OpenStreetMap
- CSS без UI-библиотек

## Деплой на Netlify

1. Загрузите проект в GitHub.

2. Создайте новый сайт в Netlify из GitHub-репозитория.

3. Укажите настройки сборки:

- Build command: `npm run build`
- Publish directory: `dist`

Эти настройки также уже записаны в `netlify.toml`.

4. В Netlify добавьте переменные окружения:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Реальные ключи не нужно добавлять в код или коммитить в GitHub.

## Таблица Supabase

Создайте таблицу `places`:

```sql
create table places (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  city text not null,
  latitude double precision not null,
  longitude double precision not null,
  image_url text not null,
  difficulty text not null,
  parking boolean not null default false,
  created_at timestamptz not null default now()
);
```

Для публичного чтения через anon key включите Row Level Security и добавьте policy:

```sql
alter table places enable row level security;

create policy "Public places are readable"
on places
for select
to anon
using (true);
```

## Формат данных

`category` может быть любым текстом: например `Озера`, `Водопады`, `Пещеры`, `Архитектура`, `Пляжи`, `Горы`.

`difficulty` тоже хранится текстом: например `Легко`, `Средне`, `Сложно`.
