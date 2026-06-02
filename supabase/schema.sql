create table if not exists places (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  city text not null,
  latitude double precision not null,
  longitude double precision not null,
  image_url text not null,
  difficulty text not null,
  route_difficulty text,
  visit_time text,
  parking boolean not null default false,
  parking_status text,
  swimming text,
  food_nearby text,
  popularity text,
  created_at timestamptz not null default now()
);

alter table places add column if not exists route_difficulty text;
alter table places add column if not exists visit_time text;
alter table places add column if not exists parking_status text;
alter table places add column if not exists swimming text;
alter table places add column if not exists food_nearby text;
alter table places add column if not exists popularity text;

alter table places enable row level security;

drop policy if exists "Public places are readable" on places;

create policy "Public places are readable"
on places
for select
to anon
using (true);

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table categories enable row level security;

drop policy if exists "Public categories are readable" on categories;

create policy "Public categories are readable"
on categories
for select
to anon
using (true);

insert into categories (name)
values
  ('Озера'),
  ('Пещеры'),
  ('Архитектура'),
  ('Водопады'),
  ('Горы'),
  ('Пляжи')
on conflict (name) do nothing;

insert into places (
  title,
  description,
  category,
  city,
  latitude,
  longitude,
  image_url,
  difficulty,
  route_difficulty,
  visit_time,
  parking,
  parking_status,
  swimming,
  food_nearby,
  popularity
)
select *
from (
  values
    (
      'Озеро Рица',
      'Горное озеро с прозрачной водой, хвойными склонами и живописной дорогой через ущелья.',
      'Озера',
      'Гудаутский район',
      43.4806,
      40.5417,
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '2-3 часа',
      true,
      'Есть',
      'Не рекомендуется',
      'Есть кафе',
      'Очень популярное'
    ),
    (
      'Новоафонская пещера',
      'Одна из самых известных пещер Кавказа с большими залами, подземной дорогой и прохладным воздухом.',
      'Пещеры',
      'Гудаутский район',
      43.0906,
      40.8100,
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '1-2 часа',
      true,
      'Есть',
      'Нет',
      'Много заведений рядом',
      'Очень популярное'
    ),
    (
      'Новоафонский монастырь',
      'Большой монастырский комплекс над Новым Афоном с видами на город, море и окрестные склоны.',
      'Архитектура',
      'Гудаутский район',
      43.0883,
      40.8126,
      'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '1-2 часа',
      true,
      'Есть',
      'Нет',
      'Много заведений рядом',
      'Очень популярное'
    ),
    (
      'Анакопийская крепость',
      'Историческая крепость на Иверской горе с панорамным видом на Новый Афон и побережье.',
      'Архитектура',
      'Гудаутский район',
      43.0928,
      40.8089,
      'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80',
      'Средне',
      'Средне',
      '1-2 часа',
      true,
      'Есть',
      'Нет',
      'Есть кафе',
      'Популярное'
    ),
    (
      'Гегский водопад',
      'Мощный водопад среди скал, к которому лучше ехать на подготовленном автомобиле или с местным гидом.',
      'Водопады',
      'Гагрский район',
      43.4356,
      40.4423,
      'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1200&q=80',
      'Только внедорожник',
      'Только внедорожник',
      '1-2 часа',
      false,
      'Ограниченная',
      'Нет',
      'Лучше взять с собой',
      'Очень популярное'
    ),
    (
      'Юпшарский каньон',
      'Узкое горное ущелье на дороге к Рице, известное высокими стенами и прохладной тенью.',
      'Горы',
      'Гагрский район',
      43.3667,
      40.4000,
      'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '30-60 минут',
      false,
      'Ограниченная',
      'Нет',
      'Лучше взять с собой',
      'Популярное'
    ),
    (
      'Водопад Девичьи слезы',
      'Небольшой водопад у дороги к Рице, удобный для короткой остановки и фотографий.',
      'Водопады',
      'Гагрский район',
      43.3325,
      40.3660,
      'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '15-30 минут',
      false,
      'Ограниченная',
      'Нет',
      'Есть кафе',
      'Популярное'
    ),
    (
      'Водопад Мужские слезы',
      'Живописный водопад на маршруте к Рице, который часто посещают вместе с каньоном и озерами.',
      'Водопады',
      'Гагрский район',
      43.3830,
      40.4300,
      'https://images.unsplash.com/photo-1524338198850-8a2ff63aaceb?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '15-30 минут',
      false,
      'Ограниченная',
      'Нет',
      'Лучше взять с собой',
      'Популярное'
    ),
    (
      'Голубое озеро',
      'Небольшое яркое озеро у дороги к Рице, популярное место для быстрой остановки.',
      'Озера',
      'Гагрский район',
      43.3547,
      40.4120,
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '30-60 минут',
      true,
      'Есть',
      'Нет',
      'Есть кафе',
      'Очень популярное'
    ),
    (
      'Пицундский пляж',
      'Широкая прибрежная зона с соснами, чистым морем и спокойным курортным ритмом.',
      'Пляжи',
      'Гагрский район',
      43.1590,
      40.3370,
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      'Полдня',
      true,
      'Есть',
      'Да',
      'Много заведений рядом',
      'Очень популярное'
    ),
    (
      'Колоннада в Гагре',
      'Узнаваемая приморская локация для прогулок, фотографий и вечернего маршрута по старой Гагре.',
      'Архитектура',
      'Гагрский район',
      43.3257,
      40.2234,
      'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '30-60 минут',
      true,
      'Есть',
      'Нет',
      'Много заведений рядом',
      'Очень популярное'
    ),
    (
      'Замок принца Ольденбургского',
      'Историческое здание в старой Гагре, связанное с развитием курорта на побережье.',
      'Архитектура',
      'Гагрский район',
      43.3265,
      40.2227,
      'https://images.unsplash.com/photo-1531816458010-fb7685eecbcb?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '30-60 минут',
      true,
      'Есть',
      'Нет',
      'Много заведений рядом',
      'Популярное'
    ),
    (
      'Сухумская набережная',
      'Главная прогулочная зона Сухума с морем, кафе, пальмами и спокойной городской атмосферой.',
      'Архитектура',
      'Сухум',
      43.0034,
      41.0155,
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '1-2 часа',
      true,
      'Есть',
      'Да',
      'Много заведений рядом',
      'Очень популярное'
    ),
    (
      'Беслетский мост',
      'Средневековый каменный мост в зеленом ущелье недалеко от Сухума.',
      'Архитектура',
      'Сухумский район',
      43.0325,
      41.0680,
      'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80',
      'Легко',
      'Легко',
      '30-60 минут',
      false,
      'Ограниченная',
      'Нет',
      'Лучше взять с собой',
      'Популярное'
    ),
    (
      'Акармара',
      'Атмосферный поселок в Ткуарчалском районе с индустриальной историей и горными видами.',
      'Архитектура',
      'Ткуарчалский район',
      42.8436,
      41.7690,
      'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80',
      'Средне',
      'Средне',
      '2-3 часа',
      false,
      'Ограниченная',
      'Нет',
      'Лучше взять с собой',
      'Популярное'
    )
) as seed_places (
  title,
  description,
  category,
  city,
  latitude,
  longitude,
  image_url,
  difficulty,
  route_difficulty,
  visit_time,
  parking,
  parking_status,
  swimming,
  food_nearby,
  popularity
)
where not exists (
  select 1 from places where places.title = seed_places.title
);

update places
set
  description = seed_places.description,
  category = seed_places.category,
  city = seed_places.city,
  latitude = seed_places.latitude,
  longitude = seed_places.longitude,
  image_url = seed_places.image_url,
  difficulty = seed_places.difficulty,
  route_difficulty = seed_places.route_difficulty,
  visit_time = seed_places.visit_time,
  parking = seed_places.parking,
  parking_status = seed_places.parking_status,
  swimming = seed_places.swimming,
  food_nearby = seed_places.food_nearby,
  popularity = seed_places.popularity
from (
  values
    ('Озеро Рица', 'Горное озеро с прозрачной водой, хвойными склонами и живописной дорогой через ущелья.', 'Озера', 'Гудаутский район', 43.4806, 40.5417, 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '2-3 часа', true, 'Есть', 'Не рекомендуется', 'Есть кафе', 'Очень популярное'),
    ('Новоафонская пещера', 'Одна из самых известных пещер Кавказа с большими залами, подземной дорогой и прохладным воздухом.', 'Пещеры', 'Гудаутский район', 43.0906, 40.8100, 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '1-2 часа', true, 'Есть', 'Нет', 'Много заведений рядом', 'Очень популярное'),
    ('Новоафонский монастырь', 'Большой монастырский комплекс над Новым Афоном с видами на город, море и окрестные склоны.', 'Архитектура', 'Гудаутский район', 43.0883, 40.8126, 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '1-2 часа', true, 'Есть', 'Нет', 'Много заведений рядом', 'Очень популярное'),
    ('Анакопийская крепость', 'Историческая крепость на Иверской горе с панорамным видом на Новый Афон и побережье.', 'Архитектура', 'Гудаутский район', 43.0928, 40.8089, 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80', 'Средне', 'Средне', '1-2 часа', true, 'Есть', 'Нет', 'Есть кафе', 'Популярное'),
    ('Гегский водопад', 'Мощный водопад среди скал, к которому лучше ехать на подготовленном автомобиле или с местным гидом.', 'Водопады', 'Гагрский район', 43.4356, 40.4423, 'https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=1200&q=80', 'Только внедорожник', 'Только внедорожник', '1-2 часа', false, 'Ограниченная', 'Нет', 'Лучше взять с собой', 'Очень популярное'),
    ('Юпшарский каньон', 'Узкое горное ущелье на дороге к Рице, известное высокими стенами и прохладной тенью.', 'Горы', 'Гагрский район', 43.3667, 40.4000, 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '30-60 минут', false, 'Ограниченная', 'Нет', 'Лучше взять с собой', 'Популярное'),
    ('Водопад Девичьи слезы', 'Небольшой водопад у дороги к Рице, удобный для короткой остановки и фотографий.', 'Водопады', 'Гагрский район', 43.3325, 40.3660, 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '15-30 минут', false, 'Ограниченная', 'Нет', 'Есть кафе', 'Популярное'),
    ('Водопад Мужские слезы', 'Живописный водопад на маршруте к Рице, который часто посещают вместе с каньоном и озерами.', 'Водопады', 'Гагрский район', 43.3830, 40.4300, 'https://images.unsplash.com/photo-1524338198850-8a2ff63aaceb?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '15-30 минут', false, 'Ограниченная', 'Нет', 'Лучше взять с собой', 'Популярное'),
    ('Голубое озеро', 'Небольшое яркое озеро у дороги к Рице, популярное место для быстрой остановки.', 'Озера', 'Гагрский район', 43.3547, 40.4120, 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '30-60 минут', true, 'Есть', 'Нет', 'Есть кафе', 'Очень популярное'),
    ('Пицундский пляж', 'Широкая прибрежная зона с соснами, чистым морем и спокойным курортным ритмом.', 'Пляжи', 'Гагрский район', 43.1590, 40.3370, 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', 'Полдня', true, 'Есть', 'Да', 'Много заведений рядом', 'Очень популярное'),
    ('Колоннада в Гагре', 'Узнаваемая приморская локация для прогулок, фотографий и вечернего маршрута по старой Гагре.', 'Архитектура', 'Гагрский район', 43.3257, 40.2234, 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '30-60 минут', true, 'Есть', 'Нет', 'Много заведений рядом', 'Очень популярное'),
    ('Замок принца Ольденбургского', 'Историческое здание в старой Гагре, связанное с развитием курорта на побережье.', 'Архитектура', 'Гагрский район', 43.3265, 40.2227, 'https://images.unsplash.com/photo-1531816458010-fb7685eecbcb?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '30-60 минут', true, 'Есть', 'Нет', 'Много заведений рядом', 'Популярное'),
    ('Сухумская набережная', 'Главная прогулочная зона Сухума с морем, кафе, пальмами и спокойной городской атмосферой.', 'Архитектура', 'Сухум', 43.0034, 41.0155, 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '1-2 часа', true, 'Есть', 'Да', 'Много заведений рядом', 'Очень популярное'),
    ('Беслетский мост', 'Средневековый каменный мост в зеленом ущелье недалеко от Сухума.', 'Архитектура', 'Сухумский район', 43.0325, 41.0680, 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=80', 'Легко', 'Легко', '30-60 минут', false, 'Ограниченная', 'Нет', 'Лучше взять с собой', 'Популярное'),
    ('Акармара', 'Атмосферный поселок в Ткуарчалском районе с индустриальной историей и горными видами.', 'Архитектура', 'Ткуарчалский район', 42.8436, 41.7690, 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80', 'Средне', 'Средне', '2-3 часа', false, 'Ограниченная', 'Нет', 'Лучше взять с собой', 'Популярное')
) as seed_places (
  title,
  description,
  category,
  city,
  latitude,
  longitude,
  image_url,
  difficulty,
  route_difficulty,
  visit_time,
  parking,
  parking_status,
  swimming,
  food_nearby,
  popularity
)
where places.title = seed_places.title;
