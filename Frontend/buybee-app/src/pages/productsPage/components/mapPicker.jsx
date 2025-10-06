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

  // Inicijalizuj mapu
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    try {
      // Marker layer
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

      // Podrazumevana lokacija (Kragujevac, Srbija)
      const defaultCenter = location?.longitude && location?.latitude
        ? [parseFloat(location.longitude), parseFloat(location.latitude)]
        : [20.9139, 44.0165];

      const map = new Map({
        target: mapRef.current,
        layers: [
          new TileLayer({
            source: new OSM(),
          }),
          markerLayer,
        ],
        view: new View({
          center: fromLonLat(defaultCenter),
          zoom: 13,
        }),
      });

      // Dodaj marker ako postoji lokacija
      if (location?.longitude && location?.latitude) {
        addMarker(parseFloat(location.longitude), parseFloat(location.latitude));
      }

      // Klik na mapu - postavi marker i reverse geocode
      map.on('click', async (event) => {
        const coords = toLonLat(event.coordinate);
        const [lon, lat] = coords;

        addMarker(lon, lat);

        // Reverse geocoding
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'ProductLocationPicker/1.0'
              }
            }
          );
          const data = await response.json();

          onLocationChange({
            longitude: lon.toFixed(6),
            latitude: lat.toFixed(6),
            street: data.address?.road || '',
            city: data.address?.city || data.address?.town || data.address?.village || '',
            postalCode: data.address?.postcode || '',
          });
        } catch (error) {
          console.error('Greška pri reverse geocoding:', error);
          onLocationChange({
            longitude: lon.toFixed(6),
            latitude: lat.toFixed(6),
            street: '',
            city: '',
            postalCode: '',
          });
        }
      });

      // Čekaj da se učita mapa
      map.once('postrender', () => {
        setMapLoaded(true);
      });

      mapInstanceRef.current = map;

      return () => {
        map.setTarget(null);
      };
    } catch (error) {
      console.error('Greška pri inicijalizaciji mape:', error);
    }
  }, []);

  // Update marker kada se promeni lokacija spolja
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
    
    const markerSource = markerLayerRef.current.getSource();
    markerSource.clear();

    const marker = new Feature({
      geometry: new Point(fromLonLat([lon, lat])),
    });

    markerSource.addFeature(marker);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1&countrycodes=rs`,
        {
          headers: {
            'User-Agent': 'ProductLocationPicker/1.0'
          }
        }
      );
      const data = await response.json();

      if (data.length > 0) {
        const result = data[0];
        const longitude = parseFloat(result.lon);
        const latitude = parseFloat(result.lat);

        // Pomeri mapu
        mapInstanceRef.current.getView().animate({
          center: fromLonLat([longitude, latitude]),
          zoom: 15,
          duration: 1000,
        });

        addMarker(longitude, latitude);

        // Reverse geocode za tačne detalje
        const reverseResponse = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,
          {
            headers: {
              'User-Agent': 'ProductLocationPicker/1.0'
            }
          }
        );
        const reverseData = await reverseResponse.json();

        onLocationChange({
          longitude: longitude.toFixed(6),
          latitude: latitude.toFixed(6),
          street: reverseData.address?.road || '',
          city: reverseData.address?.city || reverseData.address?.town || reverseData.address?.village || '',
          postalCode: reverseData.address?.postcode || '',
        });
      } else {
        alert('Lokacija nije pronađena. Pokušajte sa nazivom grada u Srbiji.');
      }
    } catch (error) {
      console.error('Greška pri pretrazi:', error);
      alert('Greška pri pretrazi lokacije.');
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
        💡 <strong>Click on the map</strong> to select a location or search for a city/address
        </div>


      <div className="map-search">
        <input
          type="text"
          placeholder="E.g.: Kragujevac, Beograd, Novi Sad..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleKeyPress}
        />
        <button type="button" onClick={handleSearch} disabled={isSearching}>
          {isSearching ? '🔍 Searching...' : '🔍 Search'}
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

      {location?.longitude && location?.latitude && (
        <div className="location-info">
          <p className="location-title">📍 Chosen location:</p>
          <p className="location-address">
            {location.street && <><strong>{location.street}</strong><br /></>}
            {location.city && `${location.city} `}
            {location.postalCode && `${location.postalCode}`}
          </p>
          <p className="coords">
            Koordinate: {parseFloat(location.latitude).toFixed(6)}, {parseFloat(location.longitude).toFixed(6)}
          </p>
        </div>
      )}
    </div>
  );
}