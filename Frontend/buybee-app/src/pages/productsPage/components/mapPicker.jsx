import { useEffect, useRef, useState } from 'react';
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat, toLonLat } from 'ol/proj';
import { Vector as VectorLayer } from 'ol/layer';
import { Vector as VectorSource } from 'ol/source';
import { Feature } from 'ol';
import { Point } from 'ol/geom';
import { Style, Icon } from 'ol/style';
import 'ol/ol.css';
import './mapPicker.css';

export default function MapPicker({ location, onLocationChange }) {
  const mapRef = useRef();
  const mapInstanceRef = useRef(null);
  const markerLayerRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  // ✅ inicijalizacija mape
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const initMap = () => {
      try {
        // marker sloj
        const markerSource = new VectorSource();
        const markerLayer = new VectorLayer({
          source: markerSource,
          style: new Style({
            image: new Icon({
              anchor: [0.5, 1],
              scale: 0.8,
              src: 'https://cdn.mapmarker.io/api/v1/pin?size=50&background=%23E46F20&text=%20&color=%23FFFFFF',
            }),
          }),
        });
        markerLayerRef.current = markerLayer;

        const defaultCenter = location?.longitude && location?.latitude
          ? [parseFloat(location.longitude), parseFloat(location.latitude)]
          : [20.9139, 44.0165]; // Kragujevac

        const map = new Map({
          target: mapRef.current,
          layers: [
            new TileLayer({ source: new OSM() }),
            markerLayer,
          ],
          view: new View({
            center: fromLonLat(defaultCenter),
            zoom: 13,
          }),
        });

        // ako postoji već lokacija — marker
        if (location?.longitude && location?.latitude) {
          addMarker(parseFloat(location.longitude), parseFloat(location.latitude));
        }

        // klik na mapu — postavi marker + reverse geocode
        map.on('click', async (event) => {
          const coords = toLonLat(event.coordinate);
          const [lon, lat] = coords;
          addMarker(lon, lat);

          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
              { headers: { 'User-Agent': 'ProductLocationPicker/1.0' } }
            );
            const data = await res.json();

            onLocationChange({
              longitude: lon.toFixed(6),
              latitude: lat.toFixed(6),
              street: data.address?.road || '',
              city: data.address?.city || data.address?.town || data.address?.village || '',
              postalCode: data.address?.postcode || '',
            });
          } catch (err) {
            console.error('Reverse geocoding error:', err);
          }
        });

        // ✅ sada ćemo sigurno sakriti loader kad mapa renderuje
        map.once('rendercomplete', () => {
          setMapLoaded(true);
        });

        mapInstanceRef.current = map;

        // ✅ sačekaj da DOM dobije dimenzije pa updateSize
        setTimeout(() => {
          map.updateSize();
        }, 300);

        return () => {
          map.setTarget(null);
        };
      } catch (err) {
        console.error('Greška pri inicijalizaciji mape:', err);
      }
    };

    // ⚡ mali delay da DOM sigurno postoji
    const t = setTimeout(initMap, 100);
    return () => clearTimeout(t);
  }, []);

  // kad se promeni lokacija spolja — pomeri marker
  useEffect(() => {
    if (mapInstanceRef.current && location?.longitude && location?.latitude) {
      const lon = parseFloat(location.longitude);
      const lat = parseFloat(location.latitude);
      if (!isNaN(lon) && !isNaN(lat)) {
        addMarker(lon, lat);
        mapInstanceRef.current.getView().animate({
          center: fromLonLat([lon, lat]),
          zoom: 15,
          duration: 500,
        });
      }
    }
  }, [location?.longitude, location?.latitude]);

  const addMarker = (lon, lat) => {
    if (!markerLayerRef.current) return;
    const src = markerLayerRef.current.getSource();
    src.clear();
    src.addFeature(new Feature({ geometry: new Point(fromLonLat([lon, lat])) }));
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&countrycodes=rs`,
        { headers: { 'User-Agent': 'ProductLocationPicker/1.0' } }
      );
      const data = await response.json();
      if (data.length > 0) {
        const result = data[0];
        const lon = parseFloat(result.lon);
        const lat = parseFloat(result.lat);
        mapInstanceRef.current.getView().animate({
          center: fromLonLat([lon, lat]),
          zoom: 15,
          duration: 1000,
        });
        addMarker(lon, lat);
        const reverse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
          { headers: { 'User-Agent': 'ProductLocationPicker/1.0' } }
        );
        const reverseData = await reverse.json();
        onLocationChange({
          longitude: lon.toFixed(6),
          latitude: lat.toFixed(6),
          street: reverseData.address?.road || '',
          city: reverseData.address?.city || reverseData.address?.town || reverseData.address?.village || '',
          postalCode: reverseData.address?.postcode || '',
        });
      } else {
        alert('Lokacija nije pronađena.');
      }
    } catch (e) {
      console.error('Greška pri pretrazi:', e);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  };

  return (
    <div className="map-picker">
      <div className="map-instructions">
        💡 <strong>Klikni na mapu</strong> da izabereš lokaciju ili pretraži po adresi.
      </div>

      <div className="map-search">
        <input
          type="text"
          placeholder="npr. Kragujevac, Beograd..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button type="button" onClick={handleSearch} disabled={isSearching}>
          {isSearching ? '🔍 Pretraga...' : '🔍 Traži'}
        </button>
      </div>

      <div className="map-wrapper">
        <div ref={mapRef} className="map-container"></div>
        {!mapLoaded && (
          <div className="map-loading">
            <div className="spinner"></div>
            <p>Učitavanje mape...</p>
          </div>
        )}
        </div>
    </div>
  );
}