// Mapbox Access Token (loaded from window.MAPBOX_ACCESS_TOKEN injected by dev.js from .env)
mapboxgl.accessToken = window.MAPBOX_ACCESS_TOKEN || '';
if (!mapboxgl.accessToken) {
  console.error('[Map] MAPBOX_ACCESS_TOKEN is missing. Set it in .env and run the dev server.');
}

// Initialize Map
const map = new mapboxgl.Map({
  container: 'map',
  style: 'mapbox://styles/mapbox/light-v11', // clean light theme map style
  center: [19.1451, 51.9194], // Centered on Poland [lng, lat]
  zoom: 5.8
});

// Map controls
map.addControl(new mapboxgl.NavigationControl(), 'top-right');

// Add Vector Tile Source and Layer for Beaches
map.on('load', () => {

  console.log('[Map] Adding beaches vector tile layer');
  map.addSource('beaches-source', {
    type: 'vector',
    // Using the URL from your TileJSON
    tiles: ['http://127.0.0.1:4000/data/beaches/{z}/{x}/{y}.pbf'],
    minzoom: 1,
    maxzoom: 15,
    bounds: [-179.980214, -77.638106, 179.948431, 82.956703]
  });

  // 2. Add the Layer to Render Every Single Point
  map.addLayer({
    id: 'beaches-layer',
    type: 'circle',
    source: 'beaches-source',
    // 'source-layer' MUST match the vector_layers id "d" from your TileJSON
    'source-layer': 'beaches',
    filter: [
      'all',
      ['has', 'name'],                // Must have the name property
      ['!=', ['get', 'name'], '']     // Name must not be an empty string
    ],
    paint: {
      // Dynamic circle radius: smaller when zoomed out, larger when zoomed in
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        1, 1.5,   // Tiny dots at zoom 1 so the map isn't a solid block of color
        8, 3,     // Mid-size dots
        15, 6     // Larger, distinct dots at max zoom
      ],

      // Bright color to make the beaches pop
      'circle-color': '#00a0e4',
      // A slight stroke helps separate overlapping points at low zoom levels
      'circle-stroke-width': 0.5,
      'circle-stroke-color': '#ffffff',
      // Slight opacity at lower zooms so overlapping points reveal density
      'circle-opacity': [
        'interpolate',
        ['linear'],
        ['zoom'],
        1, 0.6,
        8, 0.9
      ]
    }
  });

  // Change mouse cursor to pointer when hovering over beaches layer
  map.on('mouseenter', 'beaches-layer', () => {
    map.getCanvas().style.cursor = 'pointer';
  });
  map.on('mouseleave', 'beaches-layer', () => {
    map.getCanvas().style.cursor = '';
  });

  // Show popup on clicking a beach circle
  map.on('click', 'beaches-layer', (e) => {
    const coordinates = e.features[0].geometry.coordinates.slice();
    const properties = e.features[0].properties;
    const name = properties.name || 'Beach';
    const description = JSON.stringify(properties);

    while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
      coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
    }

    new mapboxgl.Popup({ offset: 10 })
      .setLngLat(coordinates)
      .setHTML(`<strong style="color: #0f172a; font-family: 'Outfit', sans-serif;">${name}</strong>${description ? `<p style="margin: 4px 0 0 0; color: #64748b; font-size: 12px; font-family: 'Outfit', sans-serif; line-height: 1.4;">${description}</p>` : ''}`)
      .addTo(map);
  });
});

// Storage for active markers on the map
const markersMap = new Map();

function handlePlaceDetected(place) {
  console.log('[Map] Place detected:', place);

  if (!place || !place.lat || !place.lng) return;

  const key = `${place.lat}_${place.lng}`;

  // If marker already exists, don't recreate it
  if (markersMap.has(key)) return;

  // Create a clean HTML element for the marker pin
  const el = document.createElement('div');
  el.className = 'custom-marker';
  el.style.width = '24px';
  el.style.height = '24px';
  el.style.display = 'flex';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.color = '#ef4444'; // red pin color
  el.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>`;

  // Bind Popup
  const popup = new mapboxgl.Popup({ offset: 25 })
    .setHTML(`<strong style="color: #0f172a; font-family: 'Outfit', sans-serif;">${place.name}</strong><p style="margin: 4px 0 0 0; color: #64748b; font-size: 12px; font-family: 'Outfit', sans-serif; line-height: 1.4;">${place.description}</p>`);

  // Add Marker to map
  const marker = new mapboxgl.Marker({ element: el })
    .setLngLat([place.lng, place.lat])
    .setPopup(popup)
    .addTo(map);

  markersMap.set(key, { marker, popup });
}

function handlePlaceClicked(place) {
  console.log('[Map] Place clicked / focus requested:', place);

  if (!place || !place.lat || !place.lng) return;

  const key = `${place.lat}_${place.lng}`;
  const record = markersMap.get(key);

  // Fly to the location
  map.flyTo({
    center: [place.lng, place.lat],
    zoom: 11,
    essential: true
  });

  // If we have a marker record, show its popup
  if (record) {
    record.marker.togglePopup();
  }
}

function clearPlaces() {
  console.log('[Map] Clearing all active place markers');
  markersMap.forEach(({ marker }) => {
    marker.remove();
  });
  markersMap.clear();
}

// Initialize AI Travel Assistant widget
$(document).ready(function () {
  if (typeof initAiwn === 'function') {
    initAiwn();
  }
  
  const urlParams = new URLSearchParams(window.location.search);
  const fullScreen = urlParams.get('fullScreen') === 'true' || urlParams.get('fullscreen') === 'true';

  window.AIWidgetNext.init({
    title: 'AI Map Assistant',
    welcomeMessage: 'Hello! Ask me about travel destinations, hotels, or tourist spots in Poland (e.g. cisna, zakopane, bieszczady, krakow). I will automatically pin them on the map!',
    primaryColor: '#6366f1',
    theme: 'light',
    fullScreen: fullScreen,
    renderPlaceMetadata: false, // Mode 2: Extract silently & trigger event
    userId: 'testuser_' + Math.round(Math.random() * 100000),
    debugMode: true,
    forceLanguage: 'pl',
    apiEndpoint: 'https://travegeo.com:3048/aiwn',
    kbPrefix: 'https://dev.sharemap.org/files/Polregio/polregio_kb_pdf/',
    adapter: {
      onPlaceDetected: handlePlaceDetected,
      onPlaceClicked: handlePlaceClicked,
      clearPlaces: clearPlaces,
      onRegulationClicked: function (doc) {
        console.log('[Map] Regulation citation clicked:', doc);
        if (doc.url || doc.filename) {
          const prefix = 'https://dev.sharemap.org/files/Polregio/polregio_kb_pdf/';
          const url = doc.url || (prefix + encodeURIComponent(doc.filename) + (doc.page ? '#page=' + doc.page : ''));
          window.open(url, '_blank', 'noopener,noreferrer');
        }
      }
    }
  });
});
