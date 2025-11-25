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
  return {
    city: cityName,
    temperature: 22,
    description: 'partly cloudy',
    humidity: 65,
    windSpeed: 3.5,
    timestamp: new Date().toISOString(),
    isMock: true,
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

    // Using OpenWeather API 2.5 (free version)
    apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`;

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

    const data: OpenWeatherResponse = await response.json();
    logger.apiResponse('GET', apiUrl, response.status, undefined, {
      cityName,
      apiCityName: data.name,
      temperature: data.main.temp,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed
    });

    const weatherData = {
      city: cityName, // Use the provided city name from frontend
      temperature: Math.round(data.main.temp),
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      timestamp: new Date().toISOString(),
      feelsLike: Math.round(data.main.feels_like),
      pressure: data.main.pressure,
      visibility: data.visibility,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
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