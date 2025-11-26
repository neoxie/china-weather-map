import { NextResponse } from 'next/server';
import logger from '@/lib/logger';
import { getWeatherData, getMockWeatherData } from '@/lib/weatherService';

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

  try {
    const weatherData = await getWeatherData(latitude, longitude, cityName);
    return NextResponse.json(weatherData);

  } catch (error) {
    logger.apiError('GET', '/api/weather', error instanceof Error ? error.message : 'Unknown error', undefined, {
      cityName,
      errorType: 'service_error',
      cause: error instanceof Error ? error.cause : undefined,
    });

    // Check specific error messages if we want to return specific status codes
    // But currently service throws generic Errors with messages.
    // We can refine this later with custom Error classes.
    
    // Fallback to mock data on error
    logger.info('Service error, returning mock data as fallback', {
      cityName,
      errorMessage: error instanceof Error ? error.message : 'Unknown error'
    });
    
    const mockData = getMockWeatherData(cityName);
    return NextResponse.json({
      ...mockData,
      error: `Network/API error - showing mock data: ${error instanceof Error ? error.message : 'Unknown error'}`,
    });
  }
}
