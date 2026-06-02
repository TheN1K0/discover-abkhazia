import { useEffect, useMemo, useState } from 'react';
import { Icon } from 'leaflet';
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { demoPlaces } from './data/demoPlaces.js';
import { hasSupabaseConfig, supabase } from './lib/supabase.js';

const ABKHAZIA_CENTER = [43.0015, 41.0234];
const ABKHAZIA_BOUNDS = [
  [42.35, 39.85],
  [43.65, 41.95],
];
const DEFAULT_ZOOM = 9;
const MIN_ZOOM = 8;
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

const leafletMarkerIcon = new Icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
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
                  onClick={() => setSelectedPlace(placeOfTheDay)}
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
              scrollWheelZoom
              className="map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />
              <MapFocus place={selectedPlace} />
              {filteredPlaces.map((place) => (
                <Marker
                  key={place.id}
                  icon={leafletMarkerIcon}
                  position={[place.latitude, place.longitude]}
                  eventHandlers={{
                    click: () => setSelectedPlace(place),
                  }}
                >
                  <Popup>
                    <strong>{place.title}</strong>
                    <span>{place.city}</span>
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
                    onClick={() => setSelectedPlace(place)}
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

        <PlaceCard place={selectedPlace} />
      </main>
    </div>
  );
}

function PlaceCard({ place }) {
  if (!place) {
    return (
      <section className="place-card empty-card" id="place-card">
        <h2>Выберите место</h2>
        <p>Карточка появится здесь после выбора точки на карте или в списке.</p>
      </section>
    );
  }

  const routeUrl = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
  const routeDifficulty = place.route_difficulty ?? place.difficulty;
  const placeDetails = [
    ['Район', place.city],
    ['Сложность маршрута', routeDifficulty],
    ['Время посещения', place.visit_time],
    ['Парковка', place.parking_status ?? getLegacyParkingLabel(place.parking)],
    ['Можно купаться', place.swimming],
    ['Еда рядом', place.food_nearby],
    ['Популярность', place.popularity],
    ['Координаты', formatCoordinates(place.latitude, place.longitude)],
  ];

  return (
    <section className="place-card" id="place-card">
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

        <dl className="details-grid">
          {placeDetails.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{formatDetailValue(value)}</dd>
            </div>
          ))}
        </dl>

        <a className="route-button" href={routeUrl} target="_blank" rel="noreferrer">
          Открыть маршрут
        </a>
      </div>
    </section>
  );
}

function getLegacyParkingLabel(parking) {
  if (parking === true) {
    return 'Есть';
  }

  if (parking === false) {
    return 'Нет';
  }

  return '';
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

function formatCoordinates(latitude, longitude) {
  const normalizedLatitude = Number(latitude);
  const normalizedLongitude = Number(longitude);

  if (
    Number.isFinite(normalizedLatitude) &&
    Number.isFinite(normalizedLongitude)
  ) {
    return `${normalizedLatitude.toFixed(4)}, ${normalizedLongitude.toFixed(4)}`;
  }

  return '';
}

export default App;
