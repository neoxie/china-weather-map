import { NextResponse } from 'next/server';
import logger from '@/lib/logger';
import { OpenWeatherResponse } from '@/lib/types';

async function fetchWithTimeout(url: string, timeout = 10000): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'NextJS-Weather-App/1.0',
        'Accept': 'application/json',
        'Cache-Control': 'no-cache',
      },
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

function getMockWeatherData(cityName: string = 'Shanghai') {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dayAfterTomorrow = new Date();
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);

  return {
    city: cityName,
    temperature: 22,
    description: 'partly cloudy',
    humidity: 65,
    windSpeed: 3.5,
    timestamp: new Date().toISOString(),
    isMock: true,
    forecast: [
      {
        date: tomorrow.toISOString().split('T')[0],
        temperature: { min: 18, max: 25 },
        description: 'sunny',
        humidity: 60,
        windSpeed: 2.8,
        icon: '01d'
      },
      {
        date: dayAfterTomorrow.toISOString().split('T')[0],
        temperature: { min: 16, max: 23 },
        description: 'light rain',
        humidity: 75,
        windSpeed: 4.2,
        icon: '10d'
      }
    ]
  };
}

export async function GET(request: Request) {
  // Get query parameters from URL first
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');
  const city = searchParams.get('city');

  // Use provided coordinates or default to Shanghai
  const latitude = lat ? parseFloat(lat) : 31.2304;
  const longitude = lon ? parseFloat(lon) : 121.4737;
  const cityName = city || 'Shanghai';

  let apiUrl = '';

  try {
    const apiKey = process.env.OPENWEATHER_API_KEY;

    if (!apiKey || apiKey === 'your_api_key_here') {
      logger.warn('OpenWeather API key not configured, returning mock data', {
        cityName,
        hasApiKey: !!apiKey,
        apiKeyValue: apiKey?.substring(0, 10) + '...'
      });
      const mockData = getMockWeatherData(cityName);
      return NextResponse.json({
        ...mockData,
        error: 'Using mock data - please configure OPENWEATHER_API_KEY in .env.local',
      });
    }

    // Using OpenWeather API 5.0 forecast API (includes current + 5 day forecast)
    apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric&cnt=16`; // 16 = 2 days (8 forecasts per day, every 3 hours)

    logger.apiRequest('GET', apiUrl, { cityName, latitude, longitude });

    const response = await fetchWithTimeout(apiUrl, 15000);

    if (!response.ok) {
      const errorText = await response.text();
      logger.apiError('GET', apiUrl, errorText, response.status, {
        cityName,
        statusText: response.statusText,
        errorText
      });

      if (response.status === 401) {
        return NextResponse.json(
          {
            error: 'Invalid OpenWeather API key. Please check your API key configuration.',
            hint: 'Get a free API key from https://openweathermap.org/api'
          },
          { status: 500 }
        );
      }

      if (response.status === 429) {
        return NextResponse.json(
          {
            error: 'API rate limit exceeded. Please try again later.',
            hint: 'Free API plans have limited requests per minute.'
          },
          { status: 429 }
        );
      }

      // Return mock data as fallback for other errors
      logger.info('API error, returning mock data as fallback', {
        cityName,
        statusCode: response.status,
        statusText: response.statusText
      });
      const mockData = getMockWeatherData(cityName);
      return NextResponse.json({
        ...mockData,
        error: `API error (${response.status}): ${response.statusText} - showing mock data`,
      });
    }

    const data = await response.json(); // Forecast API response structure

    // Extract current weather from first forecast item
    const currentWeather = data.list[0];
    const city = data.city;

    logger.apiResponse('GET', apiUrl, response.status, undefined, {
      cityName,
      apiCityName: city.name,
      temperature: currentWeather.main.temp,
      description: currentWeather.weather[0].description,
      humidity: currentWeather.main.humidity,
      windSpeed: currentWeather.wind.speed
    });

    // Process forecast data for next 2 days
    const forecastMap = new Map<string, any>();

    // Group forecasts by date and extract min/max temperatures
    data.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const today = new Date().toISOString().split('T')[0];

      // Skip today's forecasts (we want only tomorrow and day after)
      if (dateStr === today) return;

      if (!forecastMap.has(dateStr)) {
        forecastMap.set(dateStr, {
          date: dateStr,
          temperatures: [],
          descriptions: [],
          humidities: [],
          windSpeeds: [],
          icons: []
        });
      }

      const forecast = forecastMap.get(dateStr);
      forecast.temperatures.push(item.main.temp);
      forecast.descriptions.push(item.weather[0].description);
      forecast.humidities.push(item.main.humidity);
      forecast.windSpeeds.push(item.wind.speed);
      forecast.icons.push(item.weather[0].icon);
    });

    // Convert to ForecastDay format
    const forecast: any[] = Array.from(forecastMap.values())
      .slice(0, 2) // Take only first 2 days
      .map(day => ({
        date: day.date,
        temperature: {
          min: Math.round(Math.min(...day.temperatures)),
          max: Math.round(Math.max(...day.temperatures))
        },
        description: day.descriptions[Math.floor(day.descriptions.length / 2)], // Take middle of day description
        humidity: Math.round(day.humidities.reduce((a: number, b: number) => a + b, 0) / day.humidities.length),
        windSpeed: Math.round((day.windSpeeds.reduce((a: number, b: number) => a + b, 0) / day.windSpeeds.length) * 10) / 10,
        icon: day.icons[Math.floor(day.icons.length / 2)]
      }));

    const weatherData = {
      city: cityName, // Use the provided city name from frontend
      temperature: Math.round(currentWeather.main.temp),
      description: currentWeather.weather[0].description,
      humidity: currentWeather.main.humidity,
      windSpeed: currentWeather.wind.speed,
      timestamp: new Date().toISOString(),
      feelsLike: Math.round(currentWeather.main.feels_like),
      pressure: currentWeather.main.pressure,
      visibility: currentWeather.visibility || 10000,
      sunrise: city.sunrise,
      sunset: city.sunset,
      forecast: forecast.length > 0 ? forecast : undefined,
    };

    return NextResponse.json(weatherData);

  } catch (error) {
    logger.apiError('GET', apiUrl, error instanceof Error ? error.message : 'Unknown error', undefined, {
      cityName,
      errorType: 'network_error',
      cause: error instanceof Error ? error.cause : undefined,
      stack: error instanceof Error ? error.stack : undefined,
    });

    // Return mock data as fallback for network errors
    logger.info('Network error, returning mock data as fallback', {
      cityName,
      errorMessage: error instanceof Error ? error.message : 'Unknown error'
    });
    const mockData = getMockWeatherData(cityName);
    return NextResponse.json({
      ...mockData,
      error: `Network error - showing mock data: ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  }
}