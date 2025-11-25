'use client';

import { useState, useEffect } from 'react';
import { WeatherData } from '@/types/weather';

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

  // Prepare today's min/max temperature (we'll estimate from current temperature)
  const todayTemp = {
    current: weather.temperature,
    min: weather.temperature - 3, // Estimate
    max: weather.temperature + 3   // Estimate
  };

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
        <div className="text-center mb-6">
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

        {/* Three Day Weather Display */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {/* Today */}
          <DayCard
            title="今天"
            temperature={todayTemp}
            description={weather.description}
            humidity={weather.humidity}
            windSpeed={weather.windSpeed}
            isCurrentDay={true}
            isNight={isNight}
          />

          {/* Tomorrow */}
          {tomorrowData ? (
            <DayCard
              title="明天"
              date={tomorrowData.date}
              temperature={{ min: tomorrowData.temperature.min, max: tomorrowData.temperature.max }}
              description={tomorrowData.description}
              humidity={tomorrowData.humidity}
              windSpeed={tomorrowData.windSpeed}
              isCurrentDay={false}
              isNight={false}
            />
          ) : (
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 text-center flex-1 flex items-center justify-center">
              <div className="text-white/50 text-sm">明天数据加载中...</div>
            </div>
          )}

          {/* Day After Tomorrow */}
          {dayAfterData ? (
            <DayCard
              title="后天"
              date={dayAfterData.date}
              temperature={{ min: dayAfterData.temperature.min, max: dayAfterData.temperature.max }}
              description={dayAfterData.description}
              humidity={dayAfterData.humidity}
              windSpeed={dayAfterData.windSpeed}
              isCurrentDay={false}
              isNight={false}
            />
          ) : (
            <div className="bg-white/5 backdrop-blur-sm rounded-xl p-4 text-center flex-1 flex items-center justify-center">
              <div className="text-white/50 text-sm">后天数据加载中...</div>
            </div>
          )}
        </div>

        {/* Additional Weather Details */}
        <div className="text-white/90 space-y-3">
          {/* First Row: Pressure, Feels Like, Visibility */}
          <div className="grid grid-cols-3 gap-3">
            {weather.pressure && (
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-xl mb-1">🔵</div>
                <div className="text-xs text-white/70">气压</div>
                <div className="text-sm font-semibold">{weather.pressure} 百帕</div>
              </div>
            )}

            {weather.feelsLike && (
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-xl mb-1">🌡️</div>
                <div className="text-xs text-white/70">体感</div>
                <div className="text-sm font-semibold">{weather.feelsLike}°C</div>
              </div>
            )}

            {weather.visibility && (
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-xl mb-1">👁️</div>
                <div className="text-xs text-white/70">能见度</div>
                <div className="text-sm font-semibold">{(weather.visibility / 1000).toFixed(1)} 公里</div>
              </div>
            )}
          </div>

          {/* Second Row: Sunrise and Sunset */}
          {(weather.sunrise && weather.sunset) && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-lg mb-1">🌅</div>
                <div className="text-xs text-white/70">日出</div>
                <div className="text-sm font-semibold">
                  {new Date(weather.sunrise * 1000).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-lg mb-1">🌇</div>
                <div className="text-xs text-white/70">日落</div>
                <div className="text-sm font-semibold">
                  {new Date(weather.sunset * 1000).toLocaleTimeString('zh-CN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Flexible Spacer */}
      <div className="flex-1 min-h-0"></div>
    </div>
  );
}