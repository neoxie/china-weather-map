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

    // Enhanced Multi-Cloud Weather System

    // Rain Animation - Multi-layered with wind effects
    if (desc.includes('rain') || desc.includes('drizzle') || desc.includes('storm') || desc.includes('shower')) {

      // Storm clouds (for heavy rain)
      if (desc.includes('heavy') || desc.includes('storm') || desc.includes('thunderstorm')) {
        // Storm cloud layers
        for (let i = 0; i < 3; i++) {
          newParticles.push({
            id: `storm-cloud-${i}`,
            className: "weather-cloud-storm",
            style: {
              top: `${5 + Math.random() * 25}%`,
              left: `-${20 + Math.random() * 15}%`,
              width: `${200 + Math.random() * 150}px`,
              height: `${100 + Math.random() * 80}px`,
              animationDuration: `${25 + Math.random() * 15}s`,
              animationDelay: `${i * 3}s`,
              opacity: 0.3 + Math.random() * 0.3
            }
          });
        }

        // Lightning effects
        for (let i = 0; i < 2; i++) {
          newParticles.push({
            id: `lightning-${i}`,
            className: "weather-lightning-flash",
            style: {
              animationDelay: `${5 + Math.random() * 10}s`,
              opacity: 0.8
            }
          });
        }

        // Lightning bolts
        for (let i = 0; i < 3; i++) {
          newParticles.push({
            id: `lightning-bolt-${i}`,
            className: "weather-lightning-bolt",
            style: {
              top: `${10 + Math.random() * 30}%`,
              left: `${20 + Math.random() * 60}%`,
              height: `${60 + Math.random() * 80}px`,
              transform: `rotate(${-30 + Math.random() * 60}deg)`,
              animationDelay: `${8 + Math.random() * 12}s`,
              opacity: 0.9
            }
          });
        }

        // Heavy wind-affected rain
        for (let i = 0; i < 35; i++) {
          newParticles.push({
            id: `rain-wind-heavy-${i}`,
            className: "weather-rain-wind-heavy",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${0.4 + Math.random() * 0.3}s`,
              animationDelay: `${Math.random() * 2}s`,
              opacity: 0.5 + Math.random() * 0.5,
              transform: `rotate(${5 + Math.random() * 15}deg)`
            }
          });
        }

        // Rain droplets
        for (let i = 0; i < 25; i++) {
          newParticles.push({
            id: `rain-droplet-${i}`,
            className: "weather-rain-droplet",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${0.5 + Math.random() * 0.4}s`,
              animationDelay: `${Math.random() * 2.5}s`,
              opacity: 0.4 + Math.random() * 0.4,
              width: `${3 + Math.random() * 3}px`,
              height: `${3 + Math.random() * 3}px`
            }
          });
        }
      }

      // Medium rain with light clouds
      if (!desc.includes('heavy') && (desc.includes('rain') || desc.includes('shower'))) {
        // Dense cloud layers
        for (let i = 0; i < 4; i++) {
          newParticles.push({
            id: `dense-cloud-${i}`,
            className: "weather-cloud-dense",
            style: {
              top: `${8 + Math.random() * 20}%`,
              left: `-${25 + Math.random() * 10}%`,
              width: `${180 + Math.random() * 120}px`,
              height: `${90 + Math.random() * 70}px`,
              animationDuration: `${30 + Math.random() * 20}s`,
              animationDelay: `${i * 4}s`,
              opacity: 0.25 + Math.random() * 0.25
            }
          });
        }

        // Medium wind-affected rain
        for (let i = 0; i < 30; i++) {
          newParticles.push({
            id: `rain-wind-medium-${i}`,
            className: "weather-rain-wind-light",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${0.6 + Math.random() * 0.4}s`,
              animationDelay: `${Math.random() * 3}s`,
              opacity: 0.3 + Math.random() * 0.4,
              transform: `rotate(${2 + Math.random() * 8}deg)`
            }
          });
        }
      }

      // Light rain/drizzle with thin clouds
      if (desc.includes('light') || desc.includes('drizzle')) {
        // Thin cloud layers
        for (let i = 0; i < 3; i++) {
          newParticles.push({
            id: `thin-cloud-${i}`,
            className: "weather-cloud-thin",
            style: {
              top: `${10 + Math.random() * 25}%`,
              left: `-${30 + Math.random() * 20}%`,
              width: `${150 + Math.random() * 100}px`,
              height: `${60 + Math.random() * 50}px`,
              animationDuration: `${35 + Math.random() * 25}s`,
              animationDelay: `${i * 6}s`,
              opacity: 0.15 + Math.random() * 0.15
            }
          });
        }

        // Light rain drops (original style maintained)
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
      }

      // Rain splash effects at bottom (enhanced)
      for (let i = 0; i < 20; i++) {
        newParticles.push({
          id: `rain-splash-${i}`,
          className: "weather-rain-splash",
          style: {
            left: `${Math.random() * 100}%`,
            animationDuration: `${0.6 + Math.random() * 0.4}s`,
            animationDelay: `${Math.random() * 2}s`,
            opacity: 0.3 + Math.random() * 0.3,
            width: `${2 + Math.random() * 3}px`,
            height: `${2 + Math.random() * 3}px`
          }
        });
      }
    }
    // Enhanced Snow Animation - Multi-layered with cloud effects
    else if (desc.includes('snow')) {
      // Heavy snowstorm with dense clouds
      if (desc.includes('heavy') || desc.includes('blizzard')) {
        // Dense storm clouds
        for (let i = 0; i < 4; i++) {
          newParticles.push({
            id: `snow-storm-cloud-${i}`,
            className: "weather-cloud-dense",
            style: {
              top: `${5 + Math.random() * 20}%`,
              left: `-${25 + Math.random() * 15}%`,
              width: `${220 + Math.random() * 130}px`,
              height: `${110 + Math.random() * 90}px`,
              animationDuration: `${20 + Math.random() * 15}s`,
              animationDelay: `${i * 2.5}s`,
              opacity: 0.35 + Math.random() * 0.35
            }
          });
        }

        // Swirling heavy snowflakes
        for (let i = 0; i < 25; i++) {
          newParticles.push({
            id: `snow-swirl-heavy-${i}`,
            className: "weather-snow-swirl",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${3 + Math.random() * 4}s`,
              animationDelay: `${Math.random() * 6}s`,
              opacity: 0.7 + Math.random() * 0.3,
              width: `${8 + Math.random() * 8}px`,
              height: `${8 + Math.random() * 8}px`
            }
          });
        }
      }

      // Medium snow with layered clouds
      if (!desc.includes('heavy') && !desc.includes('blizzard') && !desc.includes('light')) {
        // Multi-layer clouds
        for (let i = 0; i < 5; i++) {
          const layerType = i % 3;
          newParticles.push({
            id: `snow-cloud-layer-${layerType}-${i}`,
            className: `weather-cloud-layer-${layerType + 1}`,
            style: {
              top: `${10 + Math.random() * 30}%`,
              left: `-${30 + Math.random() * 20}%`,
              width: `${160 + Math.random() * 140}px`,
              height: `${80 + Math.random() * 80}px`,
              animationDuration: `${25 + Math.random() * 20}s`,
              animationDelay: `${i * 3}s`,
              opacity: 0.2 + Math.random() * 0.3
            }
          });
        }

        // Medium swirling snowflakes
        for (let i = 0; i < 30; i++) {
          newParticles.push({
            id: `snow-swirl-medium-${i}`,
            className: "weather-snow-swirl",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${5 + Math.random() * 5}s`,
              animationDelay: `${Math.random() * 8}s`,
              opacity: 0.5 + Math.random() * 0.5,
              width: `${6 + Math.random() * 6}px`,
              height: `${6 + Math.random() * 6}px`
            }
          });
        }

        // Gentle falling snowflakes
        for (let i = 0; i < 35; i++) {
          newParticles.push({
            id: `snow-gentle-${i}`,
            className: "weather-snow-gentle",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${7 + Math.random() * 6}s`,
              animationDelay: `${Math.random() * 10}s`,
              opacity: 0.3 + Math.random() * 0.4,
              width: `${4 + Math.random() * 4}px`,
              height: `${4 + Math.random() * 4}px`
            }
          });
        }
      }

      // Light snow with wispy clouds
      if (desc.includes('light') || desc.includes('flurries')) {
        // Thin cloud layers
        for (let i = 0; i < 3; i++) {
          newParticles.push({
            id: `snow-light-cloud-${i}`,
            className: "weather-cloud-layer-1",
            style: {
              top: `${15 + Math.random() * 35}%`,
              left: `-${35 + Math.random() * 25}%`,
              width: `${140 + Math.random() * 100}px`,
              height: `${70 + Math.random() * 60}px`,
              animationDuration: `${35 + Math.random() * 25}s`,
              animationDelay: `${i * 7}s`,
              opacity: 0.1 + Math.random() * 0.2
            }
          });
        }

        // Light drifting snowflakes
        for (let i = 0; i < 20; i++) {
          newParticles.push({
            id: `snow-drift-light-${i}`,
            className: "weather-snow-gentle",
            style: {
              left: `${Math.random() * 100}%`,
              animationDuration: `${9 + Math.random() * 8}s`,
              animationDelay: `${Math.random() * 12}s`,
              opacity: 0.2 + Math.random() * 0.3,
              width: `${3 + Math.random() * 3}px`,
              height: `${3 + Math.random() * 3}px`
            }
          });
        }
      }

      // Cold shimmer effects for snow
      for (let i = 0; i < 8; i++) {
        newParticles.push({
          id: `cold-shimmer-${i}`,
          className: "weather-cold-shimmer",
          style: {
            top: `${20 + Math.random() * 50}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${4 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 8}s`
          }
        });
      }
    }
    // Enhanced Cloud Animation - Multi-layered System
    else if (desc.includes('cloud') || desc.includes('overcast')) {
      // Overcast conditions - Multiple dense cloud layers
      if (desc.includes('overcast') || desc.includes('broken') && !desc.includes('few')) {
        // Multiple dense cloud layers
        for (let i = 0; i < 6; i++) {
          const layerType = i % 3;
          newParticles.push({
            id: `overcast-cloud-layer-${layerType}-${i}`,
            className: `weather-cloud-layer-${layerType + 1}`,
            style: {
              top: `${5 + Math.random() * 40}%`,
              left: `-${30 + Math.random() * 20}%`,
              width: `${200 + Math.random() * 180}px`,
              height: `${100 + Math.random() * 100}px`,
              animationDuration: `${20 + Math.random() * 25}s`,
              animationDelay: `${i * 2}s`,
              opacity: isNight ? 0.25 + Math.random() * 0.25 : 0.35 + Math.random() * 0.35
            }
          });
        }

        // Additional gathering clouds
        for (let i = 0; i < 4; i++) {
          newParticles.push({
            id: `overcast-gather-cloud-${i}`,
            className: "weather-cloud-dense",
            style: {
              top: `${10 + Math.random() * 35}%`,
              left: `-${25 + Math.random() * 15}%`,
              width: `${180 + Math.random() * 160}px`,
              height: `${90 + Math.random() * 90}px`,
              animationDuration: `${22 + Math.random() * 20}s`,
              animationDelay: `${i * 3}s`,
              opacity: isNight ? 0.2 + Math.random() * 0.2 : 0.3 + Math.random() * 0.3
            }
          });
        }
      }

      // Scattered/few clouds - Light and fluffy
      else if (desc.includes('few') || desc.includes('scattered')) {
        // Light cloud layers
        for (let i = 0; i < 3; i++) {
          newParticles.push({
            id: `few-cloud-layer-${i}`,
            className: "weather-cloud-layer-1",
            style: {
              top: `${15 + Math.random() * 35}%`,
              left: `-${35 + Math.random() * 25}%`,
              width: `${160 + Math.random() * 120}px`,
              height: `${80 + Math.random() * 70}px`,
              animationDuration: `${30 + Math.random() * 30}s`,
              animationDelay: `${i * 6}s`,
              opacity: isNight ? 0.1 + Math.random() * 0.1 : 0.2 + Math.random() * 0.2
            }
          });
        }

        // Thin wispy clouds
        for (let i = 0; i < 5; i++) {
          newParticles.push({
            id: `few-thin-cloud-${i}`,
            className: "weather-cloud-thin",
            style: {
              top: `${20 + Math.random() * 40}%`,
              left: `-${40 + Math.random() * 30}%`,
              width: `${140 + Math.random() * 100}px`,
              height: `${60 + Math.random() * 50}px`,
              animationDuration: `${35 + Math.random() * 35}s`,
              animationDelay: `${i * 5}s`,
              opacity: isNight ? 0.08 + Math.random() * 0.12 : 0.15 + Math.random() * 0.15
            }
          });
        }
      }

      // Broken clouds - Mixed density
      else {
        // Mixed cloud layers
        for (let i = 0; i < 4; i++) {
          const layerType = i % 2 + 1;
          newParticles.push({
            id: `broken-cloud-layer-${layerType}-${i}`,
            className: `weather-cloud-layer-${layerType}`,
            style: {
              top: `${12 + Math.random() * 38}%`,
              left: `-${32 + Math.random() * 22}%`,
              width: `${180 + Math.random() * 140}px`,
              height: `${85 + Math.random() * 75}px`,
              animationDuration: `${25 + Math.random() * 28}s`,
              animationDelay: `${i * 4}s`,
              opacity: isNight ? 0.15 + Math.random() * 0.2 : 0.25 + Math.random() * 0.25
            }
          });
        }

        // Some denser clouds
        for (let i = 0; i < 2; i++) {
          newParticles.push({
            id: `broken-dense-cloud-${i}`,
            className: "weather-cloud-layer-2",
            style: {
              top: `${8 + Math.random() * 32}%`,
              left: `-${28 + Math.random() * 18}%`,
              width: `${190 + Math.random() * 130}px`,
              height: `${95 + Math.random() * 65}px`,
              animationDuration: `${23 + Math.random() * 25}s`,
              animationDelay: `${i * 7}s`,
              opacity: isNight ? 0.2 + Math.random() * 0.15 : 0.3 + Math.random() * 0.2
            }
          });
        }
      }
    }

    // Enhanced Clear Night - Multi-layered Starfield
    else if (isNight && (desc.includes('clear') || desc.includes('sunny'))) {
      // Large brilliant stars with clusters
      for (let i = 0; i < 12; i++) {
        newParticles.push({
          id: `star-large-${i}`,
          className: "weather-star-large",
          style: {
            top: `${Math.random() * 40}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 8}s`
          }
        });
      }

      // Medium stars
      for (let i = 0; i < 20; i++) {
        newParticles.push({
          id: `star-medium-${i}`,
          className: "weather-star-medium",
          style: {
            top: `${Math.random() * 50}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${2 + Math.random() * 3}s`,
            animationDelay: `${Math.random() * 6}s`
          }
        });
      }

      // Small stars with more variety
      for (let i = 0; i < 35; i++) {
        newParticles.push({
          id: `star-small-${i}`,
          className: "weather-star-small",
          style: {
            top: `${Math.random() * 60}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${4 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 9}s`
          }
        });
      }

      // Tiny background stars for depth
      for (let i = 0; i < 45; i++) {
        newParticles.push({
          id: `star-tiny-${i}`,
          className: "weather-star-tiny",
          style: {
            top: `${Math.random() * 70}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${1.5 + Math.random() * 2.5}s`,
            animationDelay: `${Math.random() * 5}s`
          }
        });
      }

      // Enhanced shooting stars - More frequent and varied
      for (let i = 0; i < 5; i++) {
        newParticles.push({
          id: `shooting-star-${i}`,
          className: "weather-shooting-star",
          style: {
            top: `${Math.random() * 30}%`,
            left: `${Math.random() * 50}%`,
            animationDuration: `${2 + Math.random() * 3}s`,
            animationDelay: `${3 + Math.random() * 15}s`
          }
        });
      }

      // More star clusters (constellations)
      for (let i = 0; i < 8; i++) {
        newParticles.push({
          id: `star-cluster-${i}`,
          className: "weather-star-cluster",
          style: {
            top: `${20 + Math.random() * 40}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${3 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 10}s`
          }
        });
      }

      // Enhanced star bursts
      for (let i = 0; i < 10; i++) {
        newParticles.push({
          id: `star-burst-${i}`,
          className: "weather-star-burst",
          style: {
            top: `${15 + Math.random() * 35}%`,
            left: `${Math.random() * 100}%`,
            animationDuration: `${2 + Math.random() * 3}s`,
            animationDelay: `${Math.random() * 12}s`
          }
        });
      }

      // Enhanced Milky way effect - Multiple layers
      for (let i = 0; i < 3; i++) {
        newParticles.push({
          id: `milky-way-${i}`,
          className: "weather-milky-way",
          style: {
            top: `${25 + Math.random() * 30}%`,
            left: `${Math.random() * 70}%`,
            animationDuration: `${8 + Math.random() * 6}s`,
            animationDelay: `${Math.random() * 15}s`
          }
        });
      }

      // More nebula clouds for depth
      for (let i = 0; i < 4; i++) {
        newParticles.push({
          id: `nebula-${i}`,
          className: "weather-nebula",
          style: {
            top: `${10 + Math.random() * 40}%`,
            left: `${Math.random() * 85}%`,
            animationDuration: `${12 + Math.random() * 10}s`,
            animationDelay: `${Math.random() * 20}s`
          }
        });
      }

      // Enhanced moon glow with subtle shimmer
      newParticles.push({
        id: `moon-glow`,
        className: "weather-moon-glow",
        style: {
          animationDuration: `${6 + Math.random() * 4}s`,
          animationDelay: `${Math.random() * 8}s`
        }
      });
    }

    // Clear Day with atmospheric effects
    else if (!isNight && (desc.includes('clear') || desc.includes('sunny'))) {
      // Heat haze layers
      for (let i = 0; i < 3; i++) {
        newParticles.push({
          id: `heat-haze-${i}`,
          className: "weather-heat-haze",
          style: {
            animationDuration: `${5 + Math.random() * 3}s`,
            animationDelay: `${i * 2}s`
          }
        });
      }

      // Subtle atmospheric shimmer
      newParticles.push({
        id: `day-atmosphere`,
        className: "weather-haze-layer",
        style: {
          animationDuration: `${8 + Math.random() * 4}s`,
          animationDelay: `${Math.random() * 5}s`
        }
      });
    }

    // Enhanced Fog/Mist Effects
    else if (desc.includes('mist') || desc.includes('fog') || desc.includes('haze')) {
      // Dense fog layers
      if (desc.includes('fog') || desc.includes('haze')) {
        for (let i = 0; i < 5; i++) {
          newParticles.push({
            id: `fog-layer-${i}`,
            className: "weather-fog-layer",
            style: {
              top: `${10 + Math.random() * 60}%`,
              left: `-${40 + Math.random() * 30}%`,
              width: `${280 + Math.random() * 200}px`,
              height: `${120 + Math.random() * 100}px`,
              animationDuration: `${25 + Math.random() * 20}s`,
              animationDelay: `${i * 3}s`,
              opacity: 0.3 + Math.random() * 0.3
            }
          });
        }
      }

      // Mist patches
      for (let i = 0; i < 6; i++) {
        newParticles.push({
          id: `mist-patch-${i}`,
          className: "weather-mist-patch",
          style: {
            top: `${20 + Math.random() * 50}%`,
            left: `-${35 + Math.random() * 25}%`,
            width: `${200 + Math.random() * 150}px`,
            height: `${80 + Math.random() * 70}px`,
            animationDuration: `${30 + Math.random() * 25}s`,
            animationDelay: `${i * 4}s`,
            opacity: 0.2 + Math.random() * 0.2
          }
        });
      }

      // Haze shimmer effects
      for (let i = 0; i < 4; i++) {
        newParticles.push({
          id: `haze-shimmer-${i}`,
          className: "weather-haze-layer",
          style: {
            animationDuration: `${6 + Math.random() * 4}s`,
            animationDelay: `${Math.random() * 8}s`
          }
        });
      }
    }

    // Wind and Dust Effects
    else if (desc.includes('dust') || desc.includes('sand') || desc.includes('squall') || desc.includes('wind')) {
      // Wind swirls
      for (let i = 0; i < 4; i++) {
        newParticles.push({
          id: `wind-swirl-${i}`,
          className: "weather-wind-swirl",
          style: {
            top: `${20 + Math.random() * 40}%`,
            left: `-${50 + Math.random() * 40}%`,
            width: `${150 + Math.random() * 100}px`,
            height: `${3 + Math.random() * 3}px`,
            animationDuration: `${4 + Math.random() * 3}s`,
            animationDelay: `${i * 2}s`,
            opacity: 0.4 + Math.random() * 0.3
          }
        });
      }

      // Dust clouds
      for (let i = 0; i < 6; i++) {
        newParticles.push({
          id: `dust-cloud-${i}`,
          className: "weather-dust-cloud",
          style: {
            top: `${25 + Math.random() * 45}%`,
            left: `-${45 + Math.random() * 35}%`,
            width: `${100 + Math.random() * 80}px`,
            height: `${50 + Math.random() * 40}px`,
            animationDuration: `${3 + Math.random() * 3}s`,
            animationDelay: `${Math.random() * 5}s`,
            opacity: 0.3 + Math.random() * 0.4
          }
        });
      }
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