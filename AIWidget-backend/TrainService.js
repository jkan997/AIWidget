const fs = require('fs');
const path = require('path');

/**
 * DistanceCalculator: computes spherical distance between two points in meters.
 * Replicates org.sharemap.traveller.bean.helper.DistanceCalculator.
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
  const deg2rad = (deg) => (deg * Math.PI) / 180.0;
  const rad2deg = (rad) => (rad * 180.0) / Math.PI;

  const theta = lon1 - lon2;
  let dist =
    Math.sin(deg2rad(lat1)) * Math.sin(deg2rad(lat2)) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.cos(deg2rad(theta));

  // Clamp dist to [-1, 1] to avoid Math.acos returning NaN on precision edge cases
  dist = Math.max(-1, Math.min(1, dist));
  dist = Math.acos(dist);
  dist = rad2deg(dist);
  dist = dist * 60 * 1.1515; // nautical miles to statute miles
  dist = dist * 1.609344; // miles to km
  dist = dist * 1000; // km to meters
  return dist;
}

/**
 * Recursively removes 'pointsArray' property from objects and arrays to reduce JSON payload size.
 */
function scanPointsArray(obj) {
  if (!obj || typeof obj !== 'object') {
    return;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) {
      scanPointsArray(obj[i]);
    }
    return;
  }
  if (Object.prototype.hasOwnProperty.call(obj, 'pointsArray')) {
    delete obj.pointsArray;
  }
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      scanPointsArray(obj[key]);
    }
  }
}

/**
 * Simplifies the raw trainsearch API JSON structure for LLM context.
 * Replicates org.sharemap.traveller.servlet.chatgpt.ConnectionTransformer.
 */
function simplifyConnections(original) {
  const result = {};

  if (!original) {
    return result;
  }

  // Basic request info
  if (original.request) {
    result.request = {
      from: original.request.startStation || '',
      to: original.request.endStation || ''
    };
  }

  if (original.id) {
    result['polregio-search-id'] = original.id;
  }

  const content = original.content;
  if (!content) {
    return result;
  }

  // Map places (index -> shortName and coordinates)
  const placesMap = new Map();
  if (Array.isArray(content.places)) {
    for (const place of content.places) {
      if (typeof place.index === 'number') {
        placesMap.set(place.index, {
          name: place.shortName || place.longName || 'Unknown',
          lat: place.lat,
          lng: place.lng,
          code: place.code
        });
      }
    }
  }

  const routes = content.routes;
  const shortRoutes = [];

  if (Array.isArray(routes)) {
    for (const r of routes) {
      const shortR = {
        name: r.name || '',
        depTime: r.depTime || '',
        arrTime: r.arrTime || '',
        duration: r.totalDuration || 0,
        distance: r.distance || 0,
        changes: r.changes !== undefined ? r.changes : 0
      };

      if (Array.isArray(r.indicativePrices) && r.indicativePrices.length > 0) {
        const p = r.indicativePrices[0];
        shortR.priceRange = {
          low: p.nativePriceLow || 0,
          high: p.nativePriceHigh || 0,
          currency: p.nativeCurrency || ''
        };
      }

      const segments = r.segments;
      const shortSegments = [];

      if (Array.isArray(segments)) {
        for (const s of segments) {
          const shortS = {
            trainName: s.trainName || '',
            trainBrand: s.trainBrand || '',
            depTime: s.depTime || '',
            arrTime: s.arrTime || '',
            duration: s.transitDuration || 0,
            distance: s.distance || 0
          };

          let fromStation = 'Unknown';
          let toStation = 'Unknown';
          let fromCoords = null;
          let toCoords = null;

          const depIdx = s.depPlace !== undefined ? s.depPlace : -1;
          const arrIdx = s.arrPlace !== undefined ? s.arrPlace : -1;

          if (placesMap.has(depIdx)) {
            const pInfo = placesMap.get(depIdx);
            fromStation = pInfo.name;
            fromCoords = { lat: pInfo.lat, lng: pInfo.lng, code: pInfo.code };
          }
          if (placesMap.has(arrIdx)) {
            const pInfo = placesMap.get(arrIdx);
            toStation = pInfo.name;
            toCoords = { lat: pInfo.lat, lng: pInfo.lng, code: pInfo.code };
          }

          shortS.fromStation = fromStation;
          shortS.toStation = toStation;
          if (fromCoords) shortS.fromStationInfo = fromCoords;
          if (toCoords) shortS.toStationInfo = toCoords;

          if (Array.isArray(s.trainAttributes)) {
            shortS.trainAttributes = s.trainAttributes
              .map((attr) => attr.short_name || attr.name)
              .filter(Boolean);
          }

          if (Array.isArray(s.indicativePrices) && s.indicativePrices.length > 0) {
            const sp = s.indicativePrices[0];
            shortS.price = {
              low: sp.nativePriceLow || 0,
              high: sp.nativePriceHigh || 0,
              currency: sp.nativeCurrency || ''
            };
          }

          shortSegments.push(shortS);
        }
      }

      shortR.segments = shortSegments;
      shortRoutes.push(shortR);
    }
  }

  result.routes = shortRoutes;
  return result;
}

class TrainService {
  constructor(options = {}) {
    this.stationsFilePath =
      options.stationsFilePath ||
      path.join(__dirname, 'data', 'polregio_stations.json');
    this.cachedStations = null;
  }

  /**
   * Loads and caches Polregio stations from JSON file.
   * Rounds lat and lng to 3 decimal places to match TransformStations.java.
   * Supports optional query filtering and limit to optimize LLM token usage.
   */
  getStations(query, limit = 50) {
    if (!this.cachedStations) {
      try {
        if (!fs.existsSync(this.stationsFilePath)) {
          console.error(
            `[TrainService] Stations file not found at: ${this.stationsFilePath}`
          );
          return [];
        }

        const raw = fs.readFileSync(this.stationsFilePath, 'utf8');
        const parsed = JSON.parse(raw);

        this.cachedStations = parsed.map((station) => ({
          name: station.name,
          lat: Math.round(station.lat * 1000) / 1000,
          lng: Math.round(station.lng * 1000) / 1000,
          id: station.id || station.polregioId || String(station.code || '')
        }));

        console.log(
          `[TrainService] Loaded ${this.cachedStations.length} Polregio stations.`
        );
      } catch (err) {
        console.error('[TrainService] Error loading stations:', err);
        return [];
      }
    }

    if (query && typeof query === 'string' && query.trim()) {
      const q = query.trim().toLowerCase();
      const filtered = this.cachedStations.filter((s) =>
        s.name.toLowerCase().includes(q)
      );
      return typeof limit === 'number' && limit > 0 ? filtered.slice(0, limit) : filtered;
    }

    return typeof limit === 'number' && limit > 0
      ? this.cachedStations.slice(0, limit)
      : this.cachedStations;
  }

  /**
   * Finds the closest Polregio station to a given [lat, lng] coordinate.
   */
  getClosestStation(lat, lng) {
    const stations = this.getStations();
    if (!stations || stations.length === 0) {
      throw new Error('Polregio stations database is empty or could not be loaded.');
    }

    let minDistance = Infinity;
    let closestStation = null;

    for (let i = 0; i < stations.length; i++) {
      const s = stations[i];
      const dist = calculateDistance(lat, lng, s.lat, s.lng);
      if (dist < minDistance) {
        minDistance = dist;
        closestStation = s;
      }
    }

    if (!closestStation) {
      throw new Error('Could not find closest station.');
    }

    return {
      name: closestStation.name,
      lat: closestStation.lat,
      lng: closestStation.lng,
      id: closestStation.id,
      distanceMeters: Math.round(minDistance)
    };
  }

  /**
   * Fetches direct non-stop/transfer-free destinations for a given station.
   */
  async getDirectDestinations(stationName) {
    if (!stationName || typeof stationName !== 'string') {
      throw new Error('stationName is required.');
    }

    const encoded = encodeURIComponent(stationName.trim());
    const url = `https://dev.sharemap.org/files/internal/polregio-assistant/direct_destinations.php?station=${encoded}`;

    console.log(`[TrainService] Fetching direct destinations from: ${url}`);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(
        `Direct destinations API responded with status ${response.status}: ${response.statusText}`
      );
    }

    const json = await response.json();
    return json;
  }

  /**
   * Queries travegeo.com/trainsearch for train routes and transforms the result.
   */
  async getTrainConnection(fromLat, fromLng, toLat, toLng, dateTime) {
    const fLat = Number(fromLat);
    const fLng = Number(fromLng);
    const tLat = Number(toLat);
    const tLng = Number(toLng);

    if (isNaN(fLat) || isNaN(fLng) || isNaN(tLat) || isNaN(tLng)) {
      throw new Error(
        `Invalid coordinates: from [${fromLat}, ${fromLng}] to [${toLat}, ${toLng}]. Expected valid numbers.`
      );
    }

    let searchDateTime = dateTime;
    if (!searchDateTime) {
      // Default: tomorrow at 10:00 UTC (matching GetPolregioConnection.java)
      const tomorrowAtTen = new Date();
      tomorrowAtTen.setUTCDate(tomorrowAtTen.getUTCDate() + 1);
      tomorrowAtTen.setUTCHours(10, 0, 0, 0);
      searchDateTime = tomorrowAtTen.toISOString();
    }

    const encodedDateTime = encodeURIComponent(searchDateTime);
    const url = `https://travegeo.com/trainsearch?fromLat=${fromLat}&fromLng=${fromLng}&toLat=${toLat}&toLng=${toLng}&dateTime=${encodedDateTime}`;

    console.log(`[TrainService] Fetching train connections from: ${url}`);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(
        `Train search API responded with status ${response.status}: ${response.statusText}`
      );
    }

    const rawJson = await response.json();

    // Strip pointsArray
    scanPointsArray(rawJson);

    // Simplify connection structure for LLM
    const simplified = simplifyConnections(rawJson);
    return simplified;
  }
}

module.exports = {
  TrainService,
  calculateDistance,
  simplifyConnections,
  scanPointsArray
};
