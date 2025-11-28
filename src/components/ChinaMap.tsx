'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Province } from '@/types/map';
import logger from '@/lib/logger';

interface AMapInstance {
  center: [number, number];
  zoom: number;
  setCenter: (center: [number, number]) => void;
  setZoom: (zoom: number) => void;
  getAllOverlays: (type: string) => unknown[];
}

interface ChinaMapProps {
  onProvinceSelect: (province: Province) => void;
  selectedProvince: Province | null;
}

export default function ChinaMap({ onProvinceSelect, selectedProvince }: ChinaMapProps) {
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapLoadError, setMapLoadError] = useState<string | null>(null);
  const [amapInstance, setAmapInstance] = useState<AMapInstance | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // 更新标记样式
  const updateMarkersStyle = useCallback((province?: Province) => {
    if (!amapInstance) return;

    const markers = amapInstance.getAllOverlays('marker') as Array<{
      getContent: () => HTMLDivElement | null;
    }>;

    markers.forEach(marker => {
      const content = marker.getContent();
      if (content && content.style) {
        if (province && content.textContent?.includes(province.name.slice(0, 2))) {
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
      if (selectedProvince?.name === province.name) {
        // Keep selected province highlighted
        div.style.background = '#3B82F6';
        div.style.color = 'white';
        div.style.transform = 'scale(1.2)';
      } else {
        // Reset to default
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
        logger.debug('AMap already loaded');
        setMapLoaded(true);
        return;
      }

      logger.info('Loading AMap script...');
      const script = document.createElement('script');
      const AMAP_KEY = process.env.NEXT_PUBLIC_AMAP_KEY || 'demo_key';

      script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}&plugin=AMap.Marker,AMap.InfoWindow`;
      script.async = true;

      script.onload = () => {
        logger.info('AMap script loaded successfully');
        if (window.AMap) {
          setMapLoaded(true);
          setMapLoadError(null);
        } else {
          setMapLoadError('AMap对象未正确初始化');
        }
      };

      script.onerror = (error) => {
        logger.error('Failed to load AMap script', { error: error instanceof Error ? error.message : 'Unknown error' });
        setMapLoadError('地图功能不可用');
      };

      // 添加超时处理
      setTimeout(() => {
        if (!window.AMap) {
          logger.warn('AMap loading timeout');
          setMapLoadError('地图加载超时，地图功能暂时不可用');
        }
      }, 10000);

      document.head.appendChild(script);
    };

    loadAMap();
  }, []);

  // 初始化地图
  useEffect(() => {
    if (mapLoaded && mapContainerRef.current && !amapInstance) {
      try {
        logger.info('Initializing AMap...');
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

        logger.info('AMap initialized successfully, adding markers...');

        // 省份和省会城市数据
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
              onProvinceSelect(province);
            });

            marker.setMap(map);
          } catch (markerError) {
            logger.error(`Failed to create marker for ${province.name}`, { error: markerError instanceof Error ? markerError.message : 'Unknown error', province: province.name });
          }
        });

        setAmapInstance(map as AMapInstance);
        logger.info('AMap setup completed successfully');
      } catch (err) {
        logger.error('Failed to initialize AMap', { error: err instanceof Error ? err.message : 'Unknown error' });
        setMapLoadError(`地图初始化失败: ${err instanceof Error ? err.message : '未知错误'}`);
      }
    }
  }, [mapLoaded, amapInstance, selectedProvince, createMarkerContent, onProvinceSelect]);

  // 更新标记样式
  useEffect(() => {
    if (selectedProvince) {
      updateMarkersStyle(selectedProvince);
    }
  }, [selectedProvince, updateMarkersStyle]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="text-center mb-4">
        <h3 className="text-sm text-gray-600 dark:text-gray-400">
          点击省份圆圈查看天气
        </h3>
      </div>

      {/* 地图容器 */}
      <div className="flex-1 mb-4 overflow-hidden relative">
        <div className="relative w-full h-full">
          {!mapLoaded && !mapLoadError && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-xl z-10">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                <p className="text-sm text-gray-600 dark:text-gray-400">加载地图中...</p>
              </div>
            </div>
          )}
          <div
            ref={mapContainerRef}
            className="w-full h-full rounded-xl"
            style={{ minHeight: '400px' }}
          />
        </div>
      </div>

      {/* 地图错误信息 */}
      {mapLoadError && (
        <div className="p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-lg dark:bg-red-900/20 dark:text-red-400 dark:border-red-600">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚠️</span>
            <span className="font-medium text-sm">地图功能不可用:</span>
            <span className="text-xs">{mapLoadError}</span>
          </div>
        </div>
      )}

      {/* 图例 */}
      <div className="mt-4 flex items-center justify-center space-x-6 text-xs text-gray-600 dark:text-gray-400">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-gray-200 border border-gray-400 rounded-full"></div>
          <span>可选省份</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-3 bg-blue-500 border border-blue-700 rounded-full"></div>
          <span>当前选中</span>
        </div>
      </div>
    </div>
  );
}