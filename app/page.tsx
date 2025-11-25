'use client';

import { useState, useCallback } from 'react';
import { WeatherData } from '@/types/weather';
import { City, Province } from '@/types/map';
import WeatherCard from '@/components/WeatherCard';
import ChinaMap from '@/components/ChinaMap';
import logger from '@/lib/logger';

const isNightTime = () => {
  const hour = new Date().getHours();
  return hour < 6 || hour >= 18;
};

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);

  const isNight = isNightTime();

  // 处理省份选择
  const handleProvinceSelect = useCallback((province: Province) => {
    setSelectedProvince(province);
  }, []);

  const fetchWeather = useCallback(async (city: City) => {
    setError(null);

    try {
      const response = await fetch(`/api/weather?lat=${city.lat}&lon=${city.lon}&city=${encodeURIComponent(city.name)}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setWeather(data);
      logger.info('Weather data fetched successfully', { city: city.name });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch weather data';
      setError(errorMessage);
      logger.error('Failed to fetch weather data', { error: errorMessage, city: city.name });
    }
  }, []);

  // 自动获取天气：组件加载时和省份变化时
  const handleProvinceSelectWithWeather = useCallback((province: Province) => {
    handleProvinceSelect(province);
    fetchWeather(province.capital);
  }, [handleProvinceSelect, fetchWeather]);

  return (
    <div className="h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-black dark:to-gray-900 font-sans p-4 sm:p-6 overflow-hidden">
      <main className="max-w-7xl mx-auto h-full">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 h-full">

          {/* Left Column - Header and China Map */}
          <div className="lg:w-2/5 lg:flex-shrink-0 flex flex-col">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sm:p-6 flex-1 flex flex-col h-full">
              {/* Header */}
              <div className="text-center mb-4 flex-shrink-0">
                <h3 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
                  中国天气地图
                </h3>
              </div>

              {/* 地图组件 */}
              <div className="flex-1 mb-4 overflow-hidden">
                <ChinaMap
                  onProvinceSelect={handleProvinceSelectWithWeather}
                  selectedProvince={selectedProvince}
                />
              </div>

              {/* Bottom Information */}
              <div className="flex-shrink-0 space-y-3">
                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg dark:bg-red-900/20 dark:text-red-400 dark:border-red-600">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">⚠️</span>
                      <span className="font-medium text-sm">天气获取错误:</span>
                      <span className="text-xs">{error}</span>
                    </div>
                  </div>
                )}

                {/* Selected Province Information */}
                {selectedProvince && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 text-sm">
                      当前选择
                    </h3>
                    <div className="space-y-1">
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        <span className="font-medium">省份:</span> {selectedProvince.name}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        <span className="font-medium">省会:</span> {selectedProvince.capital.name}
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        <span className="font-medium">坐标:</span> {selectedProvince.capital.lat.toFixed(4)}, {selectedProvince.capital.lon.toFixed(4)}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tips */}
                {!selectedProvince && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2 text-sm">
                      使用提示
                    </h3>
                    <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                      <li>• 点击地图上的省份圆圈</li>
                      <li>• 查看省会城市天气</li>
                      <li>• 支持全国34个省级行政区</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Weather Card */}
          <div className="lg:w-3/5 lg:flex-1 flex flex-col">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-4 sm:p-6 flex-1 flex flex-col h-full">
              {weather ? (
                <div className="flex-1 flex flex-col h-full overflow-y-auto">
                  <WeatherCard weather={weather} isNight={isNight} />
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center h-full">
                  <div className="text-center text-gray-500 dark:text-gray-400">
                    <div className="text-6xl mb-4">🗺️</div>
                    <p className="text-lg">点击地图选择省份查看天气</p>
                    <p className="text-sm mt-2">支持查看全国34个省会城市天气</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
