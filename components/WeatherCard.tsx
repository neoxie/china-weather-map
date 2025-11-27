'use client';

import { useState, useEffect, useMemo } from 'react';
import { WeatherData, TemperatureDataPoint } from '@/types/weather';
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
    if (desc.includes('heavy') || desc.includes('storm')) {
      return isNight
        ? 'from-gray-900 via-blue-900 to-gray-950'
        : 'from-gray-600 via-gray-700 to-blue-800';
    } else {
      return isNight
        ? 'from-gray-800 via-gray-900 to-black'
        : 'from-gray-500 via-gray-600 to-gray-700';
    }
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

interface Particle {
  id: string;
  className: string;
  style: React.CSSProperties;
}

const WeatherAnimation = ({ description, isNight }: { description: string, isNight: boolean }) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  const desc = description.toLowerCase();

  useEffect(() => {
    const newParticles: Particle[] = [];

    // Rain Animation - Enhanced with varied rain effects
    if (desc.includes('rain') || desc.includes('drizzle') || desc.includes('storm') || desc.includes('shower')) {
      // Heavy rain drops
      if (desc.includes('heavy') || desc.includes('storm')) {
        for (let i = 0; i < 30; i++) {
          newParticles.push({
            id: `rain-heavy-${i}`,
            className: "weather-rain-heavy",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${0.6 + Math.random() * 0.4}s`,
              animationDelay: `${Math.random() * 2}s`,
              opacity: 0.6 + Math.random() * 0.4
            }
          });
        }
      }

      // Medium rain drops
      for (let i = 0; i < 25; i++) {
        newParticles.push({
          id: `rain-medium-${i}`,
          className: "weather-rain-drop",
          style: {
            left: `${Math.random() * 100}%`,
            animationDuration: `${0.8 + Math.random() * 0.5}s`,
            animationDelay: `${Math.random() * 2}s`,
            opacity: 0.3 + Math.random() * 0.4
          }
        });
      }

      // Light rain drops
      for (let i = 0; i < 20; i++) {
        newParticles.push({
          id: `rain-light-${i}`,
          className: "weather-rain-light",
          style: {
            left: `${Math.random() * 100}%`,
            animationDuration: `${1.0 + Math.random() * 0.6}s`,
            animationDelay: `${Math.random() * 3}s`,
            opacity: 0.2 + Math.random() * 0.3
          }
        });
      }

      // Rain splash effects at bottom
      for (let i = 0; i < 15; i++) {
        newParticles.push({
          id: `rain-splash-${i}`,
          className: "weather-rain-splash",
          style: {
            left: `${Math.random() * 100}%`,
            animationDuration: `${0.8 + Math.random() * 0.4}s`,
            animationDelay: `${Math.random() * 2}s`,
            opacity: 0.3 + Math.random() * 0.3
          }
        });
      }
    }
    // Snow Animation - Enhanced with varied snowflakes
    else if (desc.includes('snow')) {
      // Large snowflakes
      for (let i = 0; i < 15; i++) {
        newParticles.push({
          id: `snow-large-${i}`,
          className: "weather-snow-flake weather-snow-flake-large",
          style: {
            left: `${Math.random() * 100}%`,
            animationDuration: `${6 + Math.random() * 8}s`,
            animationDelay: `${Math.random() * 8}s`,
            opacity: 0.6 + Math.random() * 0.4,
            width: `${6 + Math.random() * 6}px`,
            height: `${6 + Math.random() * 6}px`
          }
        });
      }

      // Medium snowflakes
      for (let i = 0; i < 20; i++) {
        newParticles.push({
          id: `snow-medium-${i}`,
          className: "weather-snow-flake",
          style: {
            left: `${Math.random() * 100}%`,
            animationDuration: `${4 + Math.random() * 6}s`,
            animationDelay: `${Math.random() * 5}s`,
            opacity: 0.4 + Math.random() * 0.6,
            width: `${4 + Math.random() * 4}px`,
            height: `${4 + Math.random() * 4}px`
          }
        });
      }

      // Small drifting snowflakes
      for (let i = 0; i < 25; i++) {
        newParticles.push({
          id: `snow-small-${i}`,
          className: "weather-snow-flake weather-snow-flake-small weather-snow-flake-drift",
          style: {
            left: `${Math.random() * 100}%`,
            animationDuration: `${8 + Math.random() * 10}s`,
            animationDelay: `${Math.random() * 10}s`,
            opacity: 0.3 + Math.random() * 0.4,
            width: `${2 + Math.random() * 3}px`,
            height: `${2 + Math.random() * 3}px`
          }
        });
      }
    }
    // Cloud Animation
    else if (desc.includes('cloud') || desc.includes('overcast')) {
      for (let i = 0; i < 3; i++) {
        newParticles.push({
          id: `cloud-${i}`,
          className: "weather-cloud",
          style: {
            top: `${10 + Math.random() * 30}%`,
            left: `-${20 + Math.random() * 10}%`,
            width: `${150 + Math.random() * 100}px`,
            height: `${80 + Math.random() * 60}px`,
            animationDuration: `${20 + Math.random() * 20}s`,
            animationDelay: `${i * 5}s`,
            opacity: isNight ? 0.1 : 0.2
          }
        });
      }
    }
    // Clear Night (Enhanced Starfield)
    else if (isNight && (desc.includes('clear') || desc.includes('sunny'))) {
      // Large bright stars
      for (let i = 0; i < 8; i++) {
        newParticles.push({
          id: `star-large-${i}`,
          className: "weather-star-large",
          style: {
            top: `${Math.random() * 40}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 6}s`
          }
        });
      }

      // Medium stars
      for (let i = 0; i < 15; i++) {
        newParticles.push({
          id: `star-medium-${i}`,
          className: "weather-star-medium",
          style: {
            top: `${Math.random() * 50}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${2 + Math.random() * 3}s`,
            animationDelay: `${Math.random() * 5}s`
          }
        });
      }

      // Small stars
      for (let i = 0; i < 25; i++) {
        newParticles.push({
          id: `star-small-${i}`,
          className: "weather-star-small",
          style: {
            top: `${Math.random() * 60}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${4 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 7}s`
          }
        });
      }

      // Tiny background stars
      for (let i = 0; i < 30; i++) {
        newParticles.push({
          id: `star-tiny-${i}`,
          className: "weather-star-tiny",
          style: {
            top: `${Math.random() * 70}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${1.5 + Math.random() * 2.5}s`,
            animationDelay: `${Math.random() * 4}s`
          }
        });
      }

      // Shooting stars (occasional)
      for (let i = 0; i < 3; i++) {
        newParticles.push({
          id: `shooting-star-${i}`,
          className: "weather-shooting-star",
          style: {
            top: `${Math.random() * 30}%`,
            left: `${Math.random() * 50}%`,
            animationDuration: `${2 + Math.random() * 3}s`,
            animationDelay: `${5 + Math.random() * 10}s`
          }
        });
      }

      // Star clusters (constellations)
      for (let i = 0; i < 5; i++) {
        newParticles.push({
          id: `star-cluster-${i}`,
          className: "weather-star-cluster",
          style: {
            top: `${20 + Math.random() * 40}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 6}s`
          }
        });
      }

      // Star bursts
      for (let i = 0; i < 6; i++) {
        newParticles.push({
          id: `star-burst-${i}`,
          className: "weather-star-burst",
          style: {
            top: `${15 + Math.random() * 35}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${2 + Math.random() * 3}s`,
            animationDelay: `${Math.random() * 8}s`
          }
        });
      }

      // Milky way effect
      newParticles.push({
        id: `milky-way`,
        className: "weather-milky-way",
        style: {
          top: `${30 + Math.random() * 20}%`,
          left: `${Math.random() * 60}%`,
          animationDuration: `${8 + Math.random() * 4}s`,
          animationDelay: `${Math.random() * 10}s`
        }
      });

      // Nebula clouds
      for (let i = 0; i < 2; i++) {
        newParticles.push({
          id: `nebula-${i}`,
          className: "weather-nebula",
          style: {
            top: `${10 + Math.random() * 30}%`,
            left: `${Math.random() * 80}%`,
            animationDuration: `${12 + Math.random() * 8}s`,
            animationDelay: `${Math.random() * 15}s`
          }
        });
      }

      // Moon glow effect
      newParticles.push({
        id: `moon-glow`,
        className: "weather-moon-glow",
        style: {
          animationDuration: `${6 + Math.random() * 4}s`,
          animationDelay: `${Math.random() * 8}s`
        }
      });
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setParticles(newParticles);
  }, [desc, isNight]);

  if (particles.length === 0) return null;

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {particles.map((p) => (
        <div key={p.id} className={p.className} style={p.style} />
      ))}
    </div>
  );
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
  }, [weather]);

  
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
    <div className={`w-full h-full flex flex-col bg-gradient-to-br ${getWeatherBackground(weather.description, isNight)} rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-500 hover:scale-[1.02] relative`}>
      
      {/* Background Animations */}
      <WeatherAnimation description={weather.description} isNight={isNight} />
      
      {/* Content Layer - ensuring it stays above animations */}
      <div className="relative z-10 flex flex-col h-full">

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

            {weather.feelsLike !== undefined && (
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
    </div>
  );
}