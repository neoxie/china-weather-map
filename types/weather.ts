// Weather-related type definitions

// OpenWeather API response type
export interface OpenWeatherResponse {
  coord: {
    lon: number;
    lat: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  base: string;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
    sea_level?: number;
    grnd_level?: number;
  };
  visibility: number;
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  clouds: {
    all: number;
  };
  dt: number;
  sys: {
    type: number;
    id: number;
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

// Forecast day type
export interface ForecastDay {
  date: string;
  temperature: {
    min: number;
    max: number;
  };
  description: string;
  humidity: number;
  windSpeed: number;
  icon?: string;
}

export interface ForecastItem {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  weather: Array<{
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
  };
  dt_txt: string;
}

export interface ForecastResponse {
  cod: string;
  message: number;
  cnt: number;
  list: ForecastItem[];
  city: {
    name: string;
    sunrise: number;
    sunset: number;
  };
}

// Temperature chart data point
export interface TemperatureDataPoint {
  date: string;
  dayName: string;
  minTemp: number;
  maxTemp: number;
  avgTemp: number;
  description: string;
}

// Main weather data type used in the application
export interface WeatherData {
  city: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  timestamp: string;
  feelsLike?: number;
  pressure?: number;
  visibility?: number;
  sunrise?: number;
  sunset?: number;
  min?: number;
  max?: number;
  forecast?: ForecastDay[];
  weeklyForecast?: TemperatureDataPoint[];
  error?: string;
  isMock?: boolean;
}