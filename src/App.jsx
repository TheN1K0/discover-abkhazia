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

const DEFAULT_CENTER = [43.16, 40.67];
const DEFAULT_ZOOM = 9;
const ALL_CATEGORIES = 'Все места';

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
      map.flyTo([place.latitude, place.longitude], 12, { duration: 0.7 });
    }
  }, [map, place]);

  return null;
}

function App() {
  const [places, setPlaces] = useState([]);
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadPlaces() {
      setIsLoading(true);
      setError('');

      if (!hasSupabaseConfig) {
        setPlaces(demoPlaces);
        setSelectedPlace(demoPlaces[0]);
        setIsLoading(false);
        return;
      }

      const { data, error: placesError } = await supabase
        .from('places')
        .select(
          'id,title,description,category,city,latitude,longitude,image_url,difficulty,parking,created_at',
        )
        .order('created_at', { ascending: false });

      if (placesError) {
        setError('Не удалось загрузить места из Supabase.');
        setPlaces([]);
        setSelectedPlace(null);
      } else {
        const loadedPlaces = data ?? [];
        setPlaces(loadedPlaces);
        setSelectedPlace(loadedPlaces[0] ?? null);
      }

      setIsLoading(false);
    }

    loadPlaces();
  }, []);

  const categories = useMemo(() => {
    const uniqueCategories = new Set(places.map((place) => place.category));
    return [ALL_CATEGORIES, ...Array.from(uniqueCategories).filter(Boolean)];
  }, [places]);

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
              center={DEFAULT_CENTER}
              zoom={DEFAULT_ZOOM}
              scrollWheelZoom
              className="map"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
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
          <span className="pill">{place.difficulty}</span>
        </div>

        <p className="description">{place.description}</p>

        <dl className="details-grid">
          <div>
            <dt>Город/район</dt>
            <dd>{place.city}</dd>
          </div>
          <div>
            <dt>Сложность</dt>
            <dd>{place.difficulty}</dd>
          </div>
          <div>
            <dt>Парковка</dt>
            <dd>{place.parking ? 'Есть' : 'Нет'}</dd>
          </div>
          <div>
            <dt>Координаты</dt>
            <dd>
              {Number(place.latitude).toFixed(4)},{' '}
              {Number(place.longitude).toFixed(4)}
            </dd>
          </div>
        </dl>

        <a className="route-button" href={routeUrl} target="_blank" rel="noreferrer">
          Открыть маршрут
        </a>
      </div>
    </section>
  );
}

export default App;
