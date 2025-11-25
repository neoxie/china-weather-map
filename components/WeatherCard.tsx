'use client';

import { WeatherData } from '@/lib/types';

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

interface WeatherCardProps {
  weather: WeatherData;
  isNight: boolean;
}

export default function WeatherCard({ weather, isNight }: WeatherCardProps) {
  return (
    <div className={`w-full max-w-none bg-gradient-to-br ${getWeatherBackground(weather.description, isNight)} rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:scale-[1.02]`}>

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

      {/* Main Weather Display */}
      <div className="p-6 text-white">
        {/* City and Time */}
        <div className="text-center mb-4">
          <h2 className="text-2xl font-bold mb-2 flex items-center justify-center gap-2">
            📍 {weather.city}
          </h2>
          <div className="text-white/80 text-sm">
            {new Date(weather.timestamp).toLocaleString('zh-CN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </div>
        </div>

        {/* Temperature and Weather Icon */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-3 animate-pulse">
            {getWeatherIcon(weather.description, isNight)}
          </div>
          <div className="text-5xl font-bold mb-2">
            {weather.temperature}°C
          </div>
          <div className="text-lg text-white/90 mb-2">
            {translateWeatherDescription(weather.description)}
          </div>
          {weather.feelsLike && (
            <div className="text-white/70 text-sm">
              体感温度 {weather.feelsLike}°C
            </div>
          )}
        </div>

        {/* Weather Details */}
        <div className="text-white/90">
          {/* First row: Humidity, Wind Speed, Pressure */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
              <div className="text-xl mb-1">💧</div>
              <div className="text-xs text-white/70">湿度</div>
              <div className="text-sm font-semibold">{weather.humidity}%</div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
              <div className="text-xl mb-1">💨</div>
              <div className="text-xs text-white/70">风速</div>
              <div className="text-sm font-semibold">{weather.windSpeed} 米/秒</div>
            </div>

            {weather.pressure && (
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-xl mb-1">🔵</div>
                <div className="text-xs text-white/70">气压</div>
                <div className="text-sm font-semibold">{weather.pressure} 百帕</div>
              </div>
            )}
          </div>

          {/* Second row: Visibility, Sunrise, Sunset */}
          <div className="grid grid-cols-3 gap-3">
            {weather.visibility && (
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
                <div className="text-xl mb-1">👁️</div>
                <div className="text-xs text-white/70">能见度</div>
                <div className="text-sm font-semibold">{(weather.visibility / 1000).toFixed(1)} 公里</div>
              </div>
            )}

            {weather.sunrise && (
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
            )}

            {weather.sunset && (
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
            )}
          </div>
        </div>
      </div>
    </div>
  );
}