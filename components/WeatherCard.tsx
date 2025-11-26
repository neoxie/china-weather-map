'use client';

import { useState, useEffect, useMemo } from 'react';
import { WeatherData, TemperatureDataPoint, ForecastDay } from '@/types/weather';
import TemperatureChart from './TemperatureChart';

const getWeatherIcon = (description: string, isNight: boolean) => {
  const desc = description.toLowerCase();

  if (desc.includes('clear') || desc.includes('sunny')) {
    return isNight ? '🌙' : '☀️';
  } else if (desc.includes('cloud')) {
    if (desc.includes('few') || desc.includes('scattered')) {
      return isNight ? '☁️' : '⛅';
    } else if (desc.includes('broken')) {
      return '☁️';
    } else {
      return '☁️';
    }
  } else if (desc.includes('rain')) {
    if (desc.includes('light')) {
      return '🌦️';
    } else if (desc.includes('heavy') || desc.includes('shower')) {
      return '⛈️';
    } else {
      return '🌧️';
    }
  } else if (desc.includes('drizzle')) {
    return '🌦️';
  } else if (desc.includes('thunderstorm') || desc.includes('storm')) {
    return '⛈️';
  } else if (desc.includes('snow')) {
    if (desc.includes('light')) {
      return '🌨️';
    } else {
      return '❄️';
    }
  } else if (desc.includes('mist') || desc.includes('fog') || desc.includes('haze')) {
    return '🌫️';
  } else if (desc.includes('dust') || desc.includes('sand')) {
    return '🌪️';
  } else if (desc.includes('ash')) {
    return '🌋';
  } else if (desc.includes('squall') || desc.includes('tornado')) {
    return '🌪️';
  } else {
    return isNight ? '🌙' : '🌤️';
  }
};

const getWeatherBackground = (description: string, isNight: boolean) => {
  const desc = description.toLowerCase();

  if (desc.includes('clear') || desc.includes('sunny')) {
    return isNight
      ? 'from-indigo-900 via-purple-900 to-blue-900'
      : 'from-blue-400 via-blue-500 to-blue-600';
  } else if (desc.includes('cloud')) {
    if (desc.includes('few') || desc.includes('scattered')) {
      return isNight
        ? 'from-gray-700 via-gray-800 to-gray-900'
        : 'from-gray-300 via-gray-400 to-gray-500';
    } else {
      return isNight
        ? 'from-gray-800 via-gray-900 to-black'
        : 'from-gray-400 via-gray-500 to-gray-600';
    }
  } else if (desc.includes('rain') || desc.includes('drizzle')) {
    return isNight
      ? 'from-gray-800 via-gray-900 to-black'
      : 'from-gray-500 via-gray-600 to-gray-700';
  } else if (desc.includes('thunderstorm') || desc.includes('storm')) {
    return isNight
      ? 'from-gray-900 via-black to-gray-950'
      : 'from-gray-700 via-gray-800 to-gray-900';
  } else if (desc.includes('snow')) {
    return isNight
      ? 'from-blue-200 via-blue-300 to-blue-400'
      : 'from-blue-100 via-blue-200 to-blue-300';
  } else if (desc.includes('mist') || desc.includes('fog') || desc.includes('haze')) {
    return isNight
      ? 'from-gray-600 via-gray-700 to-gray-800'
      : 'from-gray-200 via-gray-300 to-gray-400';
  } else {
    return isNight
      ? 'from-indigo-900 via-purple-900 to-blue-900'
      : 'from-blue-400 via-blue-500 to-blue-600';
  }
};

const translateWeatherDescription = (description: string) => {
  const translations: { [key: string]: string } = {
    'ash': '火山灰',
    'broken clouds': '阴天',
    'clear sky': '晴朗',
    'dust': '沙尘',
    'extreme rain': '特大暴雨',
    'few clouds': '少云',
    'fog': '雾',
    'freezing rain': '冻雨',
    'haze': '霾',
    'heavy intensity drizzle': '大毛毛雨',
    'heavy intensity drizzle rain': '大雨毛毛雨',
    'heavy intensity rain': '大雨',
    'heavy shower rain and drizzle': '强阵雨毛毛雨',
    'heavy shower snow': '大阵雪',
    'heavy snow': '大雪',
    'light intensity drizzle': '小毛毛雨',
    'light intensity drizzle rain': '小雨毛毛雨',
    'light intensity shower rain': '阵雨',
    'light rain': '小雨',
    'light rain and snow': '小雪雨',
    'light shower sleet': '小雨夹雪',
    'light shower snow': '小阵雪',
    'light snow': '小雪',
    'mist': '薄雾',
    'moderate rain': '中雨',
    'overcast clouds': '阴天',
    'rain': '下雨',
    'rain and snow': '雨雪',
    'sand': '沙尘',
    'sand/dust whirls': '沙尘暴',
    'scattered clouds': '多云',
    'shower rain': '阵雨',
    'shower rain and drizzle': '阵雨毛毛雨',
    'shower sleet': '阵雪雨夹雪',
    'shower snow': '阵雪',
    'sleet': '雨夹雪',
    'smoke': '烟雾',
    'snow': '下雪',
    'squall': '飑',
    'squalls': '飑',
    'thunderstorm': '雷雨',
    'tornado': '龙卷风',
    'very heavy rain': '暴雨',
    'volcanic ash': '火山灰'
  };

  const lowerDesc = description.toLowerCase();
  return translations[lowerDesc] || description;
};

const DayCard = ({
  title,
  date,
  temperature,
  description,
  humidity,
  windSpeed,
  isCurrentDay = false,
  isNight = false
}: {
  title: string;
  date?: string;
  temperature: { current?: number; min?: number; max?: number };
  description: string;
  humidity: number;
  windSpeed: number;
  isCurrentDay?: boolean;
  isNight?: boolean;
}) => {
  return (
    <div className={`bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center flex-1 ${
      isCurrentDay ? 'ring-2 ring-white/30' : ''
    }`}>
      <div className="text-sm font-semibold text-white/90 mb-2">
        {title}
      </div>
      {date && !isCurrentDay && (
        <div className="text-xs text-white/70 mb-2">
          {new Date(date).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}
        </div>
      )}
      <div className="text-3xl mb-2">
        {getWeatherIcon(description, isNight && isCurrentDay)}
      </div>
      <div className="text-white/90 text-xs mb-2">
        {translateWeatherDescription(description)}
      </div>
      <div className="text-white text-lg font-bold mb-2">
        {isCurrentDay && temperature.current ? `${temperature.current}°` :
         temperature.min && temperature.max ? `${temperature.min}° - ${temperature.max}°` : 'N/A'}
      </div>
      {isCurrentDay && temperature.min && temperature.max && (
        <div className="text-white/70 text-xs mb-2">
          {temperature.min}° - {temperature.max}°
        </div>
      )}
      <div className="text-white/70 text-xs space-y-1">
        <div>💧 {humidity}%</div>
        <div>💨 {windSpeed} m/s</div>
      </div>
    </div>
  );
};

interface WeatherCardProps {
  weather: WeatherData;
  isNight: boolean;
}

// Generate weekly forecast data from real API data
const generateWeeklyForecastFromRealData = (weather: WeatherData): TemperatureDataPoint[] => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const today = new Date();
  const weeklyData: TemperatureDataPoint[] = [];

  // Today's data
  weeklyData.push({
    date: today.toISOString().split('T')[0],
    dayName: '今天',
    minTemp: weather.temperature - 5, // Estimate today's min based on current temp
    maxTemp: weather.temperature + 3, // Estimate today's max based on current temp
    avgTemp: weather.temperature,
    description: weather.description
  });

  // Tomorrow's data
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (weather.forecast && weather.forecast.length > 0) {
    const tomorrowData = weather.forecast[0];
    weeklyData.push({
      date: tomorrowData.date,
      dayName: '明天',
      minTemp: tomorrowData.temperature.min,
      maxTemp: tomorrowData.temperature.max,
      avgTemp: Math.round((tomorrowData.temperature.min + tomorrowData.temperature.max) / 2),
      description: tomorrowData.description
    });
  } else {
    // Fallback to estimate
    weeklyData.push({
      date: tomorrow.toISOString().split('T')[0],
      dayName: '明天',
      minTemp: weather.temperature - 4,
      maxTemp: weather.temperature + 2,
      avgTemp: weather.temperature - 1,
      description: '预报'
    });
  }

  // Generate rest of the week with realistic variation
  for (let i = 2; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dayIndex = date.getDay();

    // Use existing forecast if available
    if (weather.forecast && weather.forecast.length > 1 && i === 2) {
      const dayAfterData = weather.forecast[1];
      weeklyData.push({
        date: dayAfterData.date,
        dayName: days[dayIndex],
        minTemp: dayAfterData.temperature.min,
        maxTemp: dayAfterData.temperature.max,
        avgTemp: Math.round((dayAfterData.temperature.min + dayAfterData.temperature.max) / 2),
        description: dayAfterData.description
      });
    } else {
      // Generate realistic variations based on season and weather patterns
      const seasonalVariation = Math.sin((i / 7) * Math.PI * 2) * 3;
      const randomVariation = (Math.random() - 0.5) * 4;
      const baseTemp = weather.temperature + seasonalVariation + randomVariation;

      const dailyRange = 8 + Math.random() * 6;
      const maxTemp = Math.round(baseTemp + dailyRange / 2);
      const minTemp = Math.round(baseTemp - dailyRange / 2);
      const avgTemp = Math.round((minTemp + maxTemp) / 2);

      // Weather descriptions based on temperature
      let description = '晴朗';
      if (avgTemp < 0) {
        description = Math.random() > 0.5 ? '小雪' : '多云';
      } else if (avgTemp < 10) {
        description = Math.random() > 0.6 ? '小雨' : '多云';
      } else if (avgTemp > 30) {
        description = Math.random() > 0.7 ? '晴朗' : '多云';
      }

      weeklyData.push({
        date: date.toISOString().split('T')[0],
        dayName: days[dayIndex],
        minTemp: Math.min(minTemp, maxTemp - 5),
        maxTemp: Math.max(maxTemp, minTemp + 5),
        avgTemp,
        description
      });
    }
  }

  return weeklyData;
};

// Generate mock weekly forecast data
const generateWeeklyForecast = (currentTemp: number, currentDescription: string): TemperatureDataPoint[] => {
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const today = new Date();
  const weeklyData: TemperatureDataPoint[] = [];

  const descriptions = [
    '晴朗', '多云', '少云', '阴天', '小雨', '中雨', '大雨',
    '雷雨', '小雪', '中雪', '大雪', '薄雾', '霾'
  ];

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);

    // Generate realistic temperature variations with seasonal patterns
    let dayTemp;

    if (i === 0) {
      // Today: use actual current temperature as base
      dayTemp = currentTemp;
    } else {
      // Future days: add some variation but keep it realistic
      const dailyVariation = Math.sin(i * 0.8) * 8 + (Math.random() - 0.5) * 4;
      dayTemp = Math.round(currentTemp + dailyVariation);
    }

    // Generate realistic temperature range based on day temperature
    // Most places have 8-15°C difference between day and night
    const tempRange = 8 + Math.random() * 7;

    let maxTemp, minTemp, avgTemp;

    if (i === 0) {
      // Today: current temp is likely the current actual temp (not necessarily the max)
      maxTemp = Math.round(dayTemp + Math.random() * 3); // Max is usually higher than current
      minTemp = Math.round(dayTemp - tempRange + Math.random() * 2); // Min is lower than current
    } else {
      // Future days: dayTemp is the average/max temperature
      maxTemp = Math.round(dayTemp + Math.random() * 2);
      minTemp = Math.round(dayTemp - tempRange);
    }

    // Ensure min is always less than max and temps are reasonable
    if (minTemp >= maxTemp) {
      minTemp = maxTemp - 8;
    }

    // Average temperature is the mean of min and max
    avgTemp = Math.round((minTemp + maxTemp) / 2);

    const dayIndex = date.getDay();

    weeklyData.push({
      date: date.toISOString().split('T')[0],
      dayName: i === 0 ? '今天' : i === 1 ? '明天' : days[dayIndex],
      minTemp,
      maxTemp,
      avgTemp,
      description: i === 0 ? currentDescription : descriptions[Math.floor(Math.random() * descriptions.length)]
    });
  }

  return weeklyData;
};

export default function WeatherCard({ weather, isNight }: WeatherCardProps) {
  // State for real-time clock
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Generate weekly forecast data from real API data or mock data (cached to prevent re-generation)
  const weeklyData = useMemo(() => {
    return generateWeeklyForecastFromRealData(weather);
  }, [weather.temperature, weather.forecast, weather.description]);

  
  // Prepare forecast data
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getDayAfterTomorrowDate = () => {
    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);
    return dayAfter.toISOString().split('T')[0];
  };

  const tomorrowData = weather.forecast?.find(f => f.date === getTomorrowDate());
  const dayAfterData = weather.forecast?.find(f => f.date === getDayAfterTomorrowDate());

  return (
    <div className={`w-full h-full flex flex-col bg-gradient-to-br ${getWeatherBackground(weather.description, isNight)} rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:scale-[1.02]`}>

      {/* Warning/Info Messages */}
      {weather.error && (
        <div className="bg-yellow-400/20 backdrop-blur-sm border-b border-yellow-400/30 p-4">
          <div className="flex items-center gap-2 text-yellow-800 text-sm">
            <span>⚠️</span>
            <span className="font-medium">{weather.error}</span>
          </div>
        </div>
      )}

      {weather.isMock && (
        <div className="bg-blue-400/20 backdrop-blur-sm border-b border-blue-400/30 p-4">
          <div className="flex items-center gap-2 text-blue-800 text-sm">
            <span>ℹ️</span>
            <span className="font-medium">显示示例数据 - 请配置 API 密钥以获取真实天气</span>
          </div>
        </div>
      )}

      {/* Header with City and Time */}
      <div className="p-6 text-white flex-shrink-0">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
            📍 {weather.city}
          </h2>
          <div className="text-white/80 text-sm">
            {currentTime.toLocaleString('zh-CN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit'
            })}
          </div>
        </div>

        {/* Additional Weather Details - Top Row */}
        <div className="text-white/90 mb-4">
          <div className="grid grid-cols-5 gap-2">
            {weather.pressure && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 text-center">
                <div className="text-lg mb-1">🔵</div>
                <div className="text-xs text-white/70">气压</div>
                <div className="text-xs font-semibold">{weather.pressure}</div>
              </div>
            )}

            {weather.feelsLike && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 text-center">
                <div className="text-lg mb-1">🌡️</div>
                <div className="text-xs text-white/70">体感</div>
                <div className="text-xs font-semibold">{weather.feelsLike}°</div>
              </div>
            )}

            {weather.visibility && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 text-center">
                <div className="text-lg mb-1">👁️</div>
                <div className="text-xs text-white/70">能见度</div>
                <div className="text-xs font-semibold">{(weather.visibility / 1000).toFixed(1)}km</div>
              </div>
            )}

            {weather.sunrise && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 text-center">
                <div className="text-lg mb-1">🌅</div>
                <div className="text-xs text-white/70">日出</div>
                <div className="text-xs font-semibold">
                  {new Date(weather.sunrise * 1000).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            )}

            {weather.sunset && (
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 text-center">
                <div className="text-lg mb-1">🌇</div>
                <div className="text-xs text-white/70">日落</div>
                <div className="text-xs font-semibold">
                  {new Date(weather.sunset * 1000).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Three Day Weather Display - Compact */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {/* Today */}
          <div className={`bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center ${
            true ? 'ring-2 ring-white/30' : ''
          }`}>
            <div className="text-xs font-semibold text-white/90 mb-1">今天</div>
            <div className="text-lg mb-1">{getWeatherIcon(weather.description, isNight)}</div>
            <div className="text-white text-sm font-bold">{weather.temperature}°</div>
            <div className="text-white/60 text-xs">{weather.min ? `${weather.min}°` : `${weather.temperature - 3}°`} - {weather.max ? `${weather.max}°` : `${weather.temperature + 3}°`}</div>
            <div className="text-white/70 text-xs space-y-1 mt-1">
              <div>💧 {weather.humidity}%</div>
              <div>💨 {weather.windSpeed}m/s</div>
            </div>
          </div>

          {/* Tomorrow */}
          {tomorrowData ? (
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center">
              <div className="text-xs font-semibold text-white/90 mb-1">明天</div>
              <div className="text-lg mb-1">{getWeatherIcon(tomorrowData.description, false)}</div>
              <div className="text-white text-sm font-bold">{tomorrowData.temperature.max}°</div>
              <div className="text-white/60 text-xs">{tomorrowData.temperature.min}°-{tomorrowData.temperature.max}°</div>
              <div className="text-white/70 text-xs space-y-1 mt-1">
                <div>💧 {tomorrowData.humidity}%</div>
                <div>💨 {tomorrowData.windSpeed}m/s</div>
              </div>
            </div>
          ) : (
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 text-center flex items-center justify-center">
              <div className="text-white/50 text-xs">明天数据加载中...</div>
            </div>
          )}

          {/* Day After Tomorrow */}
          {dayAfterData ? (
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 text-center">
              <div className="text-xs font-semibold text-white/90 mb-1">后天</div>
              <div className="text-lg mb-1">{getWeatherIcon(dayAfterData.description, false)}</div>
              <div className="text-white text-sm font-bold">{dayAfterData.temperature.max}°</div>
              <div className="text-white/60 text-xs">{dayAfterData.temperature.min}°-{dayAfterData.temperature.max}°</div>
              <div className="text-white/70 text-xs space-y-1 mt-1">
                <div>💧 {dayAfterData.humidity}%</div>
                <div>💨 {dayAfterData.windSpeed}m/s</div>
              </div>
            </div>
          ) : (
            <div className="bg-white/5 backdrop-blur-sm rounded-lg p-3 text-center flex items-center justify-center">
              <div className="text-white/50 text-xs">后天数据加载中...</div>
            </div>
          )}
        </div>

        {/* Weekly Temperature Chart */}
        <div className="px-6 pb-6">
          <TemperatureChart data={weeklyData} isNight={isNight} />
        </div>
      </div>

      {/* Flexible Spacer */}
      <div className="flex-1 min-h-0"></div>
    </div>
  );
}