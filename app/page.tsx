'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { WeatherData, City, Province } from '@/lib/types';
import WeatherCard from '@/components/WeatherCard';
import ChinaMap from '@/components/ChinaMap';

interface AMapInstance {
  center: [number, number];
  zoom: number;
  setCenter: (center: [number, number]) => void;
  setZoom: (zoom: number) => void;
  getAllOverlays: (type: string) => unknown[];
}

const isNightTime = () => {
  const hour = new Date().getHours();
  return hour < 6 || hour >= 18;
};

// 省份和省会城市数据（含高德地图坐标）
const provinces: Province[] = [
  { name: '黑龙江', capital: { name: '哈尔滨', lat: 45.7567, lon: 126.6420 }, centerX: 520, centerY: 100 },
  { name: '吉林', capital: { name: '长春', lat: 43.8171, lon: 125.3235 }, centerX: 500, centerY: 140 },
  { name: '辽宁', capital: { name: '沈阳', lat: 41.8057, lon: 123.4315 }, centerX: 480, centerY: 170 },
  { name: '内蒙古', capital: { name: '呼和浩特', lat: 40.8414, lon: 111.7519 }, centerX: 350, centerY: 140 },
  { name: '北京', capital: { name: '北京', lat: 39.9042, lon: 116.4074 }, centerX: 430, centerY: 200 },
  { name: '天津', capital: { name: '天津', lat: 39.3434, lon: 117.3616 }, centerX: 445, centerY: 205 },
  { name: '河北', capital: { name: '石家庄', lat: 38.0428, lon: 114.5149 }, centerX: 410, centerY: 210 },
  { name: '山西', capital: { name: '太原', lat: 37.8706, lon: 112.5489 }, centerX: 380, centerY: 220 },
  { name: '山东', capital: { name: '济南', lat: 36.6512, lon: 117.1201 }, centerX: 440, centerY: 240 },
  { name: '河南', capital: { name: '郑州', lat: 34.7466, lon: 113.6253 }, centerX: 380, centerY: 260 },
  { name: '陕西', capital: { name: '西安', lat: 34.3416, lon: 108.9398 }, centerX: 330, centerY: 270 },
  { name: '宁夏', capital: { name: '银川', lat: 38.4680, lon: 106.2731 }, centerX: 300, centerY: 220 },
  { name: '甘肃', capital: { name: '兰州', lat: 36.0611, lon: 103.8343 }, centerX: 260, centerY: 230 },
  { name: '青海', capital: { name: '西宁', lat: 36.6171, lon: 101.7782 }, centerX: 220, centerY: 240 },
  { name: '新疆', capital: { name: '乌鲁木齐', lat: 43.8256, lon: 87.6168 }, centerX: 120, centerY: 160 },
  { name: '西藏', capital: { name: '拉萨', lat: 29.6500, lon: 91.1000 }, centerX: 140, centerY: 320 },
  { name: '四川', capital: { name: '成都', lat: 30.5728, lon: 104.0668 }, centerX: 270, centerY: 320 },
  { name: '重庆', capital: { name: '重庆', lat: 29.5630, lon: 106.5516 }, centerX: 310, centerY: 330 },
  { name: '湖北', capital: { name: '武汉', lat: 30.5928, lon: 114.3055 }, centerX: 400, centerY: 300 },
  { name: '安徽', capital: { name: '合肥', lat: 31.8639, lon: 117.2808 }, centerX: 440, centerY: 300 },
  { name: '江苏', capital: { name: '南京', lat: 32.0603, lon: 118.7969 }, centerX: 470, centerY: 290 },
  { name: '上海', capital: { name: '上海', lat: 31.2304, lon: 121.4737 }, centerX: 490, centerY: 310 },
  { name: '浙江', capital: { name: '杭州', lat: 30.2741, lon: 120.1551 }, centerX: 480, centerY: 330 },
  { name: '湖南', capital: { name: '长沙', lat: 28.2282, lon: 112.9388 }, centerX: 380, centerY: 350 },
  { name: '江西', capital: { name: '南昌', lat: 28.6890, lon: 115.8922 }, centerX: 420, centerY: 350 },
  { name: '福建', capital: { name: '福州', lat: 26.0745, lon: 119.2965 }, centerX: 460, centerY: 380 },
  { name: '贵州', capital: { name: '贵阳', lat: 26.6470, lon: 106.6302 }, centerX: 310, centerY: 380 },
  { name: '云南', capital: { name: '昆明', lat: 25.0446, lon: 102.7103 }, centerX: 250, centerY: 410 },
  { name: '广西', capital: { name: '南宁', lat: 22.8170, lon: 108.3665 }, centerX: 340, centerY: 420 },
  { name: '广东', capital: { name: '广州', lat: 23.1291, lon: 113.2644 }, centerX: 400, centerY: 430 },
  { name: '海南', capital: { name: '海口', lat: 20.0442, lon: 110.1999 }, centerX: 360, centerY: 470 },
  { name: '香港', capital: { name: '香港', lat: 22.3193, lon: 114.1694 }, centerX: 410, centerY: 460 },
  { name: '澳门', capital: { name: '澳门', lat: 22.1987, lon: 113.5439 }, centerX: 400, centerY: 465 },
  { name: '台湾', capital: { name: '台北', lat: 25.0330, lon: 121.5654 }, centerX: 520, centerY: 390 }
];

export default function Home() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<Province | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapLoadError, setMapLoadError] = useState<string | null>(null);
  const [amapInstance, setAmapInstance] = useState<AMapInstance | null>(null);
  const [useFallbackMap, setUseFallbackMap] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  const isNight = isNightTime();

  // 更新标记样式
  const updateMarkersStyle = useCallback((selectedProvince?: Province) => {
    if (!amapInstance) return;

    const markers = amapInstance.getAllOverlays('marker') as Array<{
      getContent: () => HTMLDivElement | null;
    }>;

    markers.forEach(marker => {
      const content = marker.getContent();
      if (content && content.style) {
        if (selectedProvince && content.textContent?.includes(selectedProvince.name.slice(0, 2))) {
          content.style.background = '#3B82F6';
          content.style.color = 'white';
          content.style.transform = 'scale(1.2)';
        } else {
          content.style.background = '#E5E7EB';
          content.style.color = '#374151';
          content.style.transform = 'scale(1)';
        }
      }
    });
  }, [amapInstance]);

  // 处理省份选择
  const handleProvinceSelect = useCallback((province: Province) => {
    setSelectedProvince(province);
    updateMarkersStyle(province);
  }, [updateMarkersStyle]);

  // 创建标记内容
  const createMarkerContent = useCallback((province: Province) => {
    const div = document.createElement('div');
    div.className = 'custom-marker';
    div.style.cssText = `
      width: 30px;
      height: 30px;
      background: ${selectedProvince?.name === province.name ? '#3B82F6' : '#E5E7EB'};
      border: 2px solid white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: ${selectedProvince?.name === province.name ? 'white' : '#374151'};
      font-size: 10px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      transition: all 0.2s;
    `;
    div.textContent = province.name.slice(0, 2);

    div.addEventListener('mouseenter', () => {
      div.style.background = '#60A5FA';
      div.style.color = 'white';
      div.style.transform = 'scale(1.1)';
    });

    div.addEventListener('mouseleave', () => {
      if (selectedProvince?.name !== province.name) {
        div.style.background = '#E5E7EB';
        div.style.color = '#374151';
        div.style.transform = 'scale(1)';
      }
    });

    return div;
  }, [selectedProvince]);

  // 加载高德地图
  useEffect(() => {
    const loadAMap = () => {
      // 检查是否已经加载
      if (window.AMap) {
        console.log('AMap already loaded');
        setMapLoaded(true);
        return;
      }

      console.log('Loading AMap script...');
      const script = document.createElement('script');
      const AMAP_KEY = process.env.NEXT_PUBLIC_AMAP_KEY || 'demo_key'; // 使用环境变量或demo密钥

      // 使用demo key进行测试
      script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}&plugin=AMap.Marker,AMap.InfoWindow`;
      script.async = true;

      script.onload = () => {
        console.log('AMap script loaded successfully');
        if (window.AMap) {
          setMapLoaded(true);
          setMapLoadError(null);
        } else {
          setMapLoadError('AMap对象未正确初始化');
        }
      };

      script.onerror = (error) => {
        console.error('Failed to load AMap script:', error);
        setMapLoadError('高德地图脚本加载失败，将使用备用地图');
        setUseFallbackMap(true);
      };

      // 添加超时处理
      setTimeout(() => {
        if (!window.AMap && !useFallbackMap) {
          console.warn('AMap loading timeout, falling back to SVG map');
          setMapLoadError('地图加载超时，将使用备用地图');
          setUseFallbackMap(true);
        }
      }, 10000); // 10秒超时

      document.head.appendChild(script);
    };

    loadAMap();
  }, [useFallbackMap]);

  // 初始化地图
  useEffect(() => {
    if (mapLoaded && mapContainerRef.current && !amapInstance && !useFallbackMap) {
      try {
        console.log('Initializing AMap...');
        const AMap = window.AMap;

        if (!AMap) {
          throw new Error('AMap对象不存在');
        }

        const map = new AMap.Map(mapContainerRef.current, {
          zoom: 4,
          center: [108.9398, 34.3416], // 西安坐标，中国中心
          mapStyle: 'amap://styles/normal',
          features: ['bg', 'road', 'building'],
          viewMode: '2D'
        });

        console.log('AMap initialized successfully, adding markers...');

        // 添加省份标记
        provinces.forEach(province => {
          try {
            const marker = new AMap.Marker({
              position: [province.capital.lon, province.capital.lat],
              title: province.name,
              content: createMarkerContent(province),
              offset: new AMap.Pixel(-15, -15)
            });

            marker.on('click', () => {
              handleProvinceSelect(province);
            });

            marker.setMap(map);
          } catch (markerError) {
            console.error(`Failed to create marker for ${province.name}:`, markerError);
          }
        });

        setAmapInstance(map as AMapInstance);
        console.log('AMap setup completed successfully');
      } catch (err) {
        console.error('Failed to initialize AMap:', err);
        setMapLoadError(`地图初始化失败: ${err instanceof Error ? err.message : '未知错误'}`);
        setUseFallbackMap(true);
      }
    }
  }, [mapLoaded, amapInstance, selectedProvince, createMarkerContent, handleProvinceSelect, useFallbackMap]);

  const fetchWeather = useCallback(async (city: City) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/weather?lat=${city.lat}&lon=${city.lon}&city=${encodeURIComponent(city.name)}`);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setWeather(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  }, []); // 空依赖数组，因为函数内部不依赖外部变量

  // 自动获取天气：组件加载时和省份变化时
  useEffect(() => {
    if (selectedProvince) {
      fetchWeather(selectedProvince.capital);
    }
  }, [selectedProvince, fetchWeather]); // 依赖省份对象和fetchWeather函数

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

              {/* 地图容器 - 支持高德地图和SVG fallback */}
              <div className="flex-1 mb-4 overflow-hidden relative">
                {useFallbackMap ? (
                  /* 使用SVG地图作为fallback */
                  <div className="w-full h-full">
                    <ChinaMap
                      selectedProvince={selectedProvince}
                      onProvinceSelect={handleProvinceSelect}
                      loading={loading}
                    />
                    {mapLoadError && (
                      <div className="absolute top-4 left-4 bg-yellow-100 dark:bg-yellow-900/20 border-l-4 border-yellow-500 text-yellow-800 dark:text-yellow-400 p-3 rounded-lg z-10 max-w-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-sm">ℹ️</span>
                          <span className="text-xs font-medium">{mapLoadError}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* 高德地图容器 */
                  <div className="relative w-full h-full">
                    {(!mapLoaded || loading) && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-xl z-10">
                        <div className="text-center">
                          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {loading ? '获取天气信息中...' : '加载地图中...'}
                          </p>
                        </div>
                      </div>
                    )}
                    <div
                      ref={mapContainerRef}
                      className="w-full h-full rounded-xl"
                      style={{ minHeight: '400px' }}
                    />
                    {mapLoadError && !useFallbackMap && (
                      <div className="absolute top-4 right-4 z-10">
                        <button
                          onClick={() => setUseFallbackMap(true)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg text-sm transition-colors"
                        >
                          使用备用地图
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom Information */}
              <div className="flex-shrink-0 space-y-3">
                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg dark:bg-red-900/20 dark:text-red-400 dark:border-red-600">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">⚠️</span>
                      <span className="font-medium text-sm">错误:</span>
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
          <div className="lg:w-3/5 lg:flex-1 flex items-center">
            {weather ? (
              <div className="w-full h-full flex items-center">
                <WeatherCard weather={weather} isNight={isNight} />
              </div>
            ) : (
              <div className="h-full flex items-center justify-center w-full">
                <div className="text-center text-gray-500 dark:text-gray-400">
                  <div className="text-6xl mb-4">🗺️</div>
                  <p className="text-lg">点击地图选择省份查看天气</p>
                  <p className="text-sm mt-2">支持查看全国34个省会城市天气</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
