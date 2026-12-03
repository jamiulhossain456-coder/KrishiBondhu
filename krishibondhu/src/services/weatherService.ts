export interface WeatherLocation {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
}

export interface DailyWeather {
  date: string;
  weatherCode: number;
  maxTemperature: number;
  minTemperature: number;
  precipitationProbability: number;
}

export interface WeatherReport {
  location: WeatherLocation;
  current: CurrentWeather;
  forecast: DailyWeather[];
  fetchedAt: string;
  source: 'live' | 'cached' | 'seasonal';
  stale: boolean;
  warning?: string;
}

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    relative_humidity_2m?: number;
    apparent_temperature?: number;
    is_day?: number;
    precipitation?: number;
    weather_code?: number;
    wind_speed_10m?: number;
  };
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
    precipitation_probability_max?: number[];
  };
}

interface CachedWeather {
  cachedAt: number;
  report: WeatherReport;
}

const CACHE_TTL_MS = 20 * 60 * 1000;
const CACHE_PREFIX = 'krishibondhu.weather.v1.';
const HUBS: WeatherLocation[] = [
  { id: 'dhaka', label: 'Dhaka', latitude: 23.8103, longitude: 90.4125 },
  { id: 'rajshahi', label: 'Rajshahi', latitude: 24.3745, longitude: 88.6042 },
  { id: 'rangpur', label: 'Rangpur', latitude: 25.7439, longitude: 89.2752 },
  { id: 'mymensingh', label: 'Mymensingh', latitude: 24.7471, longitude: 90.4203 },
  { id: 'sylhet', label: 'Sylhet', latitude: 24.8949, longitude: 91.8687 },
  { id: 'khulna', label: 'Khulna', latitude: 22.8456, longitude: 89.5403 },
  { id: 'barishal', label: 'Barishal', latitude: 22.701, longitude: 90.3535 },
  { id: 'chattogram', label: 'Chattogram', latitude: 22.3569, longitude: 91.7832 },
];

export const DEFAULT_WEATHER_LOCATION = HUBS[0];
export const BANGLADESH_WEATHER_HUBS = HUBS;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidReport(value: unknown): value is WeatherReport {
  if (!value || typeof value !== 'object') return false;
  const report = value as Partial<WeatherReport>;
  return Boolean(
    report.location &&
    isFiniteNumber(report.current?.temperature) &&
    isFiniteNumber(report.current?.apparentTemperature) &&
    isFiniteNumber(report.current?.humidity) &&
    isFiniteNumber(report.current?.weatherCode) &&
    Array.isArray(report.forecast) &&
    report.forecast.length > 0
  );
}

function readCache(location: WeatherLocation): CachedWeather | null {
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${location.id}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const cached = parsed as Partial<CachedWeather>;
    if (!isFiniteNumber(cached.cachedAt) || !isValidReport(cached.report)) return null;
    return cached as CachedWeather;
  } catch {
    return null;
  }
}

function writeCache(location: WeatherLocation, report: WeatherReport): void {
  try {
    const value: CachedWeather = { cachedAt: Date.now(), report };
    window.localStorage.setItem(`${CACHE_PREFIX}${location.id}`, JSON.stringify(value));
  } catch {
    // Weather remains usable for this visit when browser storage is unavailable.
  }
}

function parseResponse(location: WeatherLocation, data: OpenMeteoResponse): WeatherReport {
  const current = data.current;
  const daily = data.daily;
  if (
    !current ||
    !daily?.time?.length ||
    !daily.weather_code ||
    !daily.temperature_2m_max ||
    !daily.temperature_2m_min ||
    !daily.precipitation_probability_max ||
    !isFiniteNumber(current.temperature_2m) ||
    !isFiniteNumber(current.relative_humidity_2m) ||
    !isFiniteNumber(current.apparent_temperature) ||
    !isFiniteNumber(current.is_day) ||
    !isFiniteNumber(current.precipitation) ||
    !isFiniteNumber(current.weather_code) ||
    !isFiniteNumber(current.wind_speed_10m)
  ) {
    throw new Error('The weather service returned incomplete forecast data.');
  }

  const forecast = daily.time.slice(0, 5).map((date, index) => {
    const weatherCode = daily.weather_code?.[index];
    const maxTemperature = daily.temperature_2m_max?.[index];
    const minTemperature = daily.temperature_2m_min?.[index];
    const precipitationProbability = daily.precipitation_probability_max?.[index];
    if (
      !isFiniteNumber(weatherCode) ||
      !isFiniteNumber(maxTemperature) ||
      !isFiniteNumber(minTemperature) ||
      !isFiniteNumber(precipitationProbability)
    ) {
      throw new Error('The weather service returned incomplete daily forecast data.');
    }
    return { date, weatherCode, maxTemperature, minTemperature, precipitationProbability };
  });

  return {
    location,
    current: {
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: current.is_day === 1,
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      windSpeed: current.wind_speed_10m,
    },
    forecast,
    fetchedAt: new Date().toISOString(),
    source: 'live',
    stale: false,
  };
}

function seasonalFallback(location: WeatherLocation, warning?: string): WeatherReport {
  const month = new Date().getMonth();
  const rainySeason = month >= 5 && month <= 9;
  const hotSeason = month >= 2 && month <= 5;
  const temperature = hotSeason ? 31 : rainySeason ? 29 : 25;
  const weatherCode = rainySeason ? 61 : hotSeason ? 2 : 1;
  const today = new Date();
  const forecast = Array.from({ length: 5 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + index, 12);
    return {
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      weatherCode,
      maxTemperature: temperature + 3,
      minTemperature: temperature - 5,
      precipitationProbability: rainySeason ? 55 : hotSeason ? 20 : 10,
    };
  });
  return {
    location,
    current: {
      temperature,
      apparentTemperature: temperature + 1,
      humidity: rainySeason ? 78 : 62,
      isDay: true,
      precipitation: 0,
      weatherCode,
      windSpeed: 8,
    },
    forecast,
    fetchedAt: new Date().toISOString(),
    source: 'seasonal',
    stale: true,
    warning,
  };
}

export async function getWeatherReport(
  location: WeatherLocation,
  options: { forceRefresh?: boolean; signal?: AbortSignal } = {}
): Promise<WeatherReport> {
  const cached = readCache(location);
  if (!options.forceRefresh && cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return { ...cached.report, source: 'cached', stale: false };
  }

  try {
    const query = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'Asia/Dhaka',
      forecast_days: '5',
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query.toString()}`, { signal: options.signal });
    if (!response.ok) throw new Error(`Weather service request failed (${response.status}).`);
    const report = parseResponse(location, await response.json() as OpenMeteoResponse);
    writeCache(location, report);
    return report;
  } catch (error) {
    if (options.signal?.aborted) throw error;
    const warning = error instanceof Error ? error.message : 'Weather data could not be refreshed.';
    if (cached) {
      return { ...cached.report, source: 'cached', stale: true, warning };
    }
    return seasonalFallback(location, warning);
  }
}
