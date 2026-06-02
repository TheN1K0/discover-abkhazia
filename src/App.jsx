import { useEffect, useMemo, useRef, useState } from 'react';
import { divIcon } from 'leaflet';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import { demoPlaces } from './data/demoPlaces.js';
import { hasSupabaseConfig, supabase } from './lib/supabase.js';

const ABKHAZIA_CENTER = [43.0015, 41.0234];
const ABKHAZIA_BOUNDS = [
  [42.35, 39.85],
  [43.65, 41.95],
];
const DEFAULT_ZOOM = 9;
const MIN_ZOOM = 9;
const MAX_ZOOM = 17;
const SELECTED_PLACE_ZOOM = 12;
const ALL_CATEGORIES = 'Все места';
const FALLBACK_CATEGORIES = [
  'Озера',
  'Водопады',
  'Пещеры',
  'Архитектура',
  'Пляжи',
  'Горы',
];
const WATER_CATEGORIES = ['Озера', 'Пляжи', 'Водопады', 'Реки', 'Каньоны'];
const WATER_TITLE_KEYWORDS = ['озеро', 'пляж', 'водопад', 'каньон', 'набережная'];
const WHY_VISIT_BY_TITLE = {
  'Озеро Рица':
    'Одно из самых известных мест Абхазии с горными видами, чистым воздухом и красивой дорогой через ущелья.',
  'Новоафонская пещера':
    'Место впечатляет масштабом подземных залов и ощущением настоящего путешествия внутрь горы.',
  'Новоафонский монастырь':
    'Историческое место с красивой архитектурой, атмосферой старого Нового Афона и видом на окрестности.',
  'Анакопийская крепость':
    'Сюда стоит подняться ради древних стен, панорамных видов и ощущения старой истории на вершине горы.',
  'Гегский водопад':
    'Один из самых мощных природных маршрутов Абхазии: дорога, скалы и водопад создают сильное впечатление.',
  'Юпшарский каньон':
    'Каньон хорош для короткой остановки на дороге к Рице: высокие стены ущелья сразу задают горное настроение.',
  'Водопад Девичьи слезы':
    'Небольшая, но фотогеничная остановка по пути к главным горным маршрутам Гагрского района.',
  'Водопад Мужские слезы':
    'Живописная точка на дороге к Рице, которую удобно добавить в маршрут вместе с каньоном и озерами.',
  'Голубое озеро':
    'Яркий цвет воды и удобное расположение делают озеро идеальной короткой остановкой в горах.',
  'Пицундский пляж':
    'Хорошее место для спокойного отдыха у моря, прогулок вдоль берега и купания в теплый сезон.',
  'Колоннада в Гагре':
    'Одна из самых узнаваемых локаций старой Гагры, подходящая для прогулки, фото и вечернего маршрута.',
  'Замок принца Ольденбургского':
    'Место с историей старого курорта, необычной архитектурой и атмосферой приморской Гагры.',
  'Сухумская набережная':
    'Приятный городской маршрут у моря с кафе, пальмами и спокойным ритмом Сухума.',
  'Беслетский мост':
    'Камерная историческая точка в зеленом ущелье, где легко почувствовать старую Абхазию без суеты.',
  Акармара:
    'Атмосферное место для тех, кто любит необычные маршруты, горные виды и индустриальную историю.',
};

const leafletMarkerIcon = divIcon({
  className: 'place-marker',
  html: '<span></span>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28],
});

function MapFocus({ place }) {
  const map = useMap();

  useEffect(() => {
    if (place?.latitude && place?.longitude) {
      map.flyTo([place.latitude, place.longitude], SELECTED_PLACE_ZOOM, {
        duration: 0.7,
      });
    }
  }, [map, place]);

  return null;
}

function normalizeCategory(category) {
  if (typeof category === 'string') {
    return category.trim();
  }

  return '';
}

function normalizeCategories(categoriesData) {
  return (categoriesData ?? [])
    .map((category) =>
      normalizeCategory(category.name ?? category.title ?? category.slug),
    )
    .filter(Boolean);
}

function getUniqueCategories(categoryLists) {
  return Array.from(
    new Set(categoryLists.flat().map(normalizeCategory).filter(Boolean)),
  );
}

function App() {
  const placeCardRef = useRef(null);
  const [places, setPlaces] = useState([]);
  const [supabaseCategories, setSupabaseCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setError('');

      if (!hasSupabaseConfig) {
        setPlaces(demoPlaces);
        setSupabaseCategories([]);
        setSelectedPlace(demoPlaces[0]);
        setIsLoading(false);
        return;
      }

      const placesRequest = supabase
        .from('places')
        .select(
          'id,title,description,category,city,latitude,longitude,image_url,difficulty,route_difficulty,visit_time,parking,parking_status,swimming,food_nearby,popularity,created_at',
        )
        .order('created_at', { ascending: false });

      const categoriesRequest = supabase
        .from('categories')
        .select('name')
        .order('name', { ascending: true });

      const [placesResult, categoriesResult] = await Promise.allSettled([
        placesRequest,
        categoriesRequest,
      ]);

      const placesResponse =
        placesResult.status === 'fulfilled'
          ? placesResult.value
          : { data: null, error: placesResult.reason };
      const categoriesResponse =
        categoriesResult.status === 'fulfilled'
          ? categoriesResult.value
          : { data: null, error: categoriesResult.reason };

      if (categoriesResponse.error) {
        console.warn(
          'Supabase categories request failed. The app will use categories from places and fallback categories.',
          categoriesResponse.error,
        );
      } else {
        setSupabaseCategories(normalizeCategories(categoriesResponse.data));
      }

      if (placesResponse.error) {
        console.error('Supabase places request failed.', {
          message: placesResponse.error.message,
          details: placesResponse.error.details,
          hint: placesResponse.error.hint,
          code: placesResponse.error.code,
        });
        setError('Supabase недоступен. Показаны демонстрационные места.');
        setPlaces(demoPlaces);
        setSelectedPlace(demoPlaces[0]);
        setIsLoading(false);
        return;
      }

      const loadedPlaces = placesResponse.data ?? [];
      setPlaces(loadedPlaces);
      setSelectedPlace(loadedPlaces[0] ?? null);
      setIsLoading(false);
    }

    loadData();
  }, []);

  const categories = useMemo(() => {
    const categoriesFromPlaces = places.map((place) => place.category);
    const uniqueCategories = getUniqueCategories([
      supabaseCategories,
      categoriesFromPlaces,
      FALLBACK_CATEGORIES,
    ]);

    return [ALL_CATEGORIES, ...uniqueCategories];
  }, [places, supabaseCategories]);

  const filteredPlaces = useMemo(() => {
    if (activeCategory === ALL_CATEGORIES) {
      return places;
    }

    return places.filter((place) => place.category === activeCategory);
  }, [activeCategory, places]);

  const placeOfTheDay = useMemo(() => {
    if (!places.length) {
      return null;
    }

    const dayNumber = new Date().getDate();
    return places[dayNumber % places.length];
  }, [places]);

  function handleCategoryChange(category) {
    setActiveCategory(category);
    const nextPlace =
      category === ALL_CATEGORIES
        ? places[0]
        : places.find((place) => place.category === category);
    setSelectedPlace(nextPlace ?? null);
  }

  function scrollToPlaceCard() {
    window.requestAnimationFrame(() => {
      placeCardRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  }

  function handlePlaceSelect(place, shouldScroll = false) {
    setSelectedPlace(place);

    if (shouldScroll) {
      scrollToPlaceCard();
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Discover Abkhazia">
          <span className="brand-mark">DA</span>
          <span>
            <strong>Discover Abkhazia</strong>
            <small>Карта красивых мест</small>
          </span>
        </a>
        <nav className="nav-links" aria-label="Главное меню">
          <a href="#map">Карта</a>
          <a href="#places">Места</a>
          <a href="#place-card">Карточка</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Travel map service</p>
            <h1>Откройте красивые места Абхазии на интерактивной карте</h1>
            <p>
              Фильтруйте локации по категориям, выбирайте место из списка и
              открывайте маршрут прямо из карточки.
            </p>
          </div>

          <aside className="daily-place" aria-label="Место дня">
            <span>Место дня</span>
            {placeOfTheDay ? (
              <>
                <strong>{placeOfTheDay.title}</strong>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => handlePlaceSelect(placeOfTheDay, true)}
                >
                  Смотреть на карте
                </button>
              </>
            ) : (
              <strong>Добавьте места в Supabase</strong>
            )}
          </aside>
        </section>

        <section className="layout-grid">
          <div className="map-panel" id="map">
            <MapContainer
              center={ABKHAZIA_CENTER}
              zoom={DEFAULT_ZOOM}
              minZoom={MIN_ZOOM}
              maxZoom={MAX_ZOOM}
              maxBounds={ABKHAZIA_BOUNDS}
              maxBoundsViscosity={1.0}
              worldCopyJump={false}
              scrollWheelZoom
              className="map"
            >
              <TileLayer
                attribution='Tiles &copy; Esri, Garmin, FAO, NOAA, USGS & contributors'
                url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}"
              />
              <MapFocus place={selectedPlace} />
              {filteredPlaces.map((place) => (
                <Marker
                  key={place.id}
                  icon={leafletMarkerIcon}
                  position={[place.latitude, place.longitude]}
                  eventHandlers={{
                    click: () => handlePlaceSelect(place),
                  }}
                >
                  <Popup className="place-popup">
                    <article>
                      <img src={place.image_url} alt={place.title} />
                      <div>
                        <strong>{place.title}</strong>
                        <span>{place.category}</span>
                        <small>{place.city}</small>
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePlaceSelect(place, true)}
                      >
                        Смотреть карточку
                      </button>
                    </article>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>

          <aside className="sidebar" id="places">
            <section className="filters" aria-label="Фильтры по категориям">
              <h2>Категории</h2>
              <div className="filter-list">
                {categories.map((category) => (
                  <button
                    className={
                      category === activeCategory
                        ? 'filter-button active'
                        : 'filter-button'
                    }
                    key={category}
                    type="button"
                    onClick={() => handleCategoryChange(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </section>

            <section className="places-list" aria-live="polite">
              <div className="section-heading">
                <h2>Места</h2>
                <span>{filteredPlaces.length}</span>
              </div>

              {isLoading && <p className="muted">Загружаем места...</p>}
              {error && <p className="error">{error}</p>}
              {!isLoading && !error && filteredPlaces.length === 0 && (
                <p className="muted">В этой категории пока нет мест.</p>
              )}

              <div className="place-buttons">
                {filteredPlaces.map((place) => (
                  <button
                    className={
                      selectedPlace?.id === place.id
                        ? 'place-row selected'
                        : 'place-row'
                    }
                    key={place.id}
                    type="button"
                    onClick={() => handlePlaceSelect(place, true)}
                  >
                    <span>
                      <strong>{place.title}</strong>
                      <small>{place.city}</small>
                    </span>
                    <em>{place.category}</em>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </section>

        <PlaceCard place={selectedPlace} cardRef={placeCardRef} />
      </main>
    </div>
  );
}

function PlaceCard({ place, cardRef }) {
  if (!place) {
    return (
      <section className="place-card empty-card" id="place-card" ref={cardRef}>
        <h2>Выберите место</h2>
        <p>Карточка появится здесь после выбора точки на карте или в списке.</p>
      </section>
    );
  }

  const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
  const routeDifficulty = place.route_difficulty ?? place.difficulty;
  const placeDetails = getPlaceDetails(place, routeDifficulty);

  return (
    <section className="place-card" id="place-card" ref={cardRef}>
      <div className="place-image-wrap">
        <img src={place.image_url} alt={place.title} className="place-image" />
      </div>

      <div className="place-content">
        <div className="place-title-row">
          <div>
            <p className="eyebrow">{place.category}</p>
            <h2>{place.title}</h2>
          </div>
          <span className="pill">{formatDetailValue(routeDifficulty)}</span>
        </div>

        <p className="description">{place.description}</p>

        <div className="why-visit">
          <span>Почему стоит посетить</span>
          <p>{getWhyVisitText(place)}</p>
        </div>

        <dl className="details-grid">
          {placeDetails.map(([icon, label, value]) => (
            <div key={label}>
              <dt>
                <span aria-hidden="true">{icon}</span>
                {label}
              </dt>
              <dd>{formatDetailValue(value)}</dd>
            </div>
          ))}
        </dl>

        <a className="route-button" href={routeUrl} target="_blank" rel="noreferrer">
          🧭 Открыть маршрут
        </a>
      </div>
    </section>
  );
}

function getPlaceDetails(place, routeDifficulty) {
  const details = [
    ['📍', 'Район', place.city],
    ['🥾', 'Сложность маршрута', formatRouteDifficulty(routeDifficulty)],
    ['⏱', 'Время посещения', place.visit_time],
    ['🚗', 'Парковка', formatParking(place.parking_status, place.parking)],
    ['🍽', 'Еда рядом', formatFoodNearby(place.food_nearby)],
    ['🔥', 'Популярность', formatPopularity(place.popularity)],
  ];

  if (shouldShowSwimming(place)) {
    details.splice(4, 0, ['🌊', 'Можно купаться', formatSwimming(place.swimming)]);
  }

  return details;
}

function getLegacyParkingLabel(parking) {
  if (parking === true) {
    return 'Есть парковка';
  }

  if (parking === false) {
    return 'Парковки нет';
  }

  return '';
}

function shouldShowSwimming(place) {
  const category = normalizeCategory(place.category);
  const title = normalizeCategory(place.title).toLowerCase();
  const swimming = normalizeCategory(place.swimming).toLowerCase();

  return (
    WATER_CATEGORIES.includes(category) ||
    WATER_TITLE_KEYWORDS.some((keyword) => title.includes(keyword)) ||
    ['да', 'можно купаться', 'только летом', 'не рекомендуется'].includes(
      swimming,
    )
  );
}

function formatRouteDifficulty(value) {
  const normalizedValue = normalizeCategory(value).toLowerCase();
  const labels = {
    легко: '🥾 Лёгкий маршрут',
    средне: '🥾 Средний маршрут',
    сложно: '⛰ Сложный маршрут',
    'только внедорожник': '🚙 Только внедорожник',
    'пеший маршрут': '🚶 Пеший маршрут',
  };

  return labels[normalizedValue] ?? value;
}

function formatParking(parkingStatus, legacyParking) {
  const value = normalizeCategory(parkingStatus || getLegacyParkingLabel(legacyParking));
  const labels = {
    есть: '🚗 Есть парковка',
    'есть парковка': '🚗 Есть парковка',
    ограниченная: '🚗 Парковка ограничена',
    нет: '🚗 Парковки нет',
    'парковки нет': '🚗 Парковки нет',
    'зависит от сезона': '🚗 Парковка зависит от сезона',
  };

  return labels[value.toLowerCase()] ?? value;
}

function formatSwimming(value) {
  const normalizedValue = normalizeCategory(value).toLowerCase();
  const labels = {
    да: '🌊 Можно купаться',
    нет: '🌊 Купаться нельзя',
    'не рекомендуется': '🌊 Купаться не рекомендуется',
    'только летом': '🌊 Купание только летом',
  };

  return labels[normalizedValue] ?? value;
}

function formatFoodNearby(value) {
  const normalizedValue = normalizeCategory(value).toLowerCase();
  const labels = {
    'есть кафе': '🍽 Есть кафе',
    'много заведений рядом': '🍽 Много заведений рядом',
    'лучше взять с собой': '🍽 Лучше взять еду с собой',
    'нет рядом': '🍽 Еды рядом нет',
  };

  return labels[normalizedValue] ?? value;
}

function formatPopularity(value) {
  const normalizedValue = normalizeCategory(value).toLowerCase();
  const labels = {
    'очень популярное': '🔥 Очень популярное место',
    популярное: '🔥 Популярное место',
    средняя: '🔥 Средняя популярность',
    'спокойное место': '🔥 Спокойное место',
    малоизвестное: '🔥 Малоизвестное место',
  };

  return labels[normalizedValue] ?? value;
}

function getWhyVisitText(place) {
  return (
    WHY_VISIT_BY_TITLE[place.title] ??
    'Это место стоит добавить в маршрут ради красивых видов, местной атмосферы и знакомства с Абхазией без лишней спешки.'
  );
}

function formatDetailValue(value) {
  if (typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  return 'Уточняется';
}

export default App;
