'use client';

import { useState } from 'react';
import { Province } from '@/lib/types';

// 中国省份和省会城市数据（重新定位以适应中国地图轮廓）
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

interface ChinaMapProps {
  selectedProvince: Province | null;
  onProvinceSelect: (province: Province) => void;
  loading?: boolean;
}

export default function ChinaMap({ selectedProvince, onProvinceSelect, loading = false }: ChinaMapProps) {
  const [hoveredProvince, setHoveredProvince] = useState<Province | null>(null);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
          选择省份查看天气
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          点击地图上的省份
        </p>
      </div>

      {/* 中国地图容器 - 自适应显示区域 */}
      <div className="relative bg-gradient-to-br from-blue-50 to-blue-100 dark:from-gray-700 dark:to-gray-800 rounded-xl p-4 flex-1 overflow-hidden">
        <svg
          viewBox="0 0 600 500"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* 中国版图轮廓 */}
          <g>
            {/* 基于真实地图的中国边界轮廓 */}
            <path
              d="
                M 100 90
                L 180 75
                L 260 65
                L 340 55
                L 420 50
                L 480 60
                L 520 80
                L 540 110
                L 550 150
                L 545 190
                L 530 230
                L 510 270
                L 490 310
                L 470 350
                L 450 380
                L 420 410
                L 380 440
                L 340 460
                L 300 470
                L 260 475
                L 220 470
                L 180 455
                L 140 430
                L 100 395
                L 70 350
                L 50 300
                L 40 250
                L 45 200
                L 60 150
                L 80 110
                Z
              "
              fill="none"
              stroke="#374151"
              strokeWidth="2"
              className="dark:stroke-gray-600"
              opacity="0.3"
            />

            {/* 东北三省突出部分 */}
            <path
              d="
                M 480 60
                L 520 55
                L 550 70
                L 560 100
                L 555 130
                L 540 150
                L 515 155
                L 495 145
                L 480 120
                L 475 85
                Z
              "
              fill="none"
              stroke="#374151"
              strokeWidth="1.5"
              className="dark:stroke-gray-600"
              opacity="0.3"
            />

            {/* 新疆西部边界 */}
            <path
              d="
                M 100 90
                L 80 70
                L 90 55
                L 120 50
                L 160 55
                L 180 65
                L 175 80
                L 140 85
                L 110 88
                Z
              "
              fill="none"
              stroke="#374151"
              strokeWidth="1.5"
              className="dark:stroke-gray-600"
              opacity="0.3"
            />

            {/* 南部海岸线 */}
            <path
              d="
                M 420 410
                L 440 420
                L 460 435
                L 470 455
                L 465 470
                L 450 475
                L 430 470
                L 410 455
                L 395 435
                L 385 415
                Z
              "
              fill="none"
              stroke="#374151"
              strokeWidth="1.5"
              className="dark:stroke-gray-600"
              opacity="0.3"
            />

            {/* 台湾岛轮廓 */}
            <path
              d="
                M 530 380
                L 545 370
                L 555 380
                L 550 395
                L 535 405
                L 520 400
                L 510 385
                L 515 370
                Z
              "
              fill="none"
              stroke="#374151"
              strokeWidth="1.5"
              className="dark:stroke-gray-600"
              opacity="0.3"
            />

            {/* 海南岛轮廓 */}
            <path
              d="
                M 385 455
                L 400 450
                L 405 465
                L 395 475
                L 380 470
                L 375 460
                Z
              "
              fill="none"
              stroke="#374151"
              strokeWidth="1.5"
              className="dark:stroke-gray-600"
              opacity="0.3"
            />

            {/* 南海诸岛示意 */}
            <g opacity="0.2">
              <circle cx="420" cy="475" r="1.5" fill="#374151" className="dark:fill-gray-600"/>
              <circle cx="440" cy="470" r="1.5" fill="#374151" className="dark:fill-gray-600"/>
              <circle cx="460" cy="465" r="1.5" fill="#374151" className="dark:fill-gray-600"/>
              <circle cx="480" cy="460" r="1.5" fill="#374151" className="dark:fill-gray-600"/>
              <circle cx="445" cy="480" r="1" fill="#374151" className="dark:fill-gray-600"/>
              <circle cx="465" cy="475" r="1" fill="#374151" className="dark:fill-gray-600"/>
            </g>
          </g>

          {/* 省份标记 */}
          <g>
            {provinces.map((province) => {
              const isSelected = selectedProvince?.name === province.name;
              const isHovered = hoveredProvince?.name === province.name;

              return (
                <g key={province.name}>
                  {/* 省份圆形标记 */}
                  <circle
                    cx={province.centerX}
                    cy={province.centerY}
                    r={20}
                    fill={
                      isSelected
                        ? '#3B82F6'
                        : isHovered
                        ? '#60A5FA'
                        : '#E5E7EB'
                    }
                    stroke={isSelected ? '#1D4ED8' : '#9CA3AF'}
                    strokeWidth={isSelected ? 3 : 1.5}
                    className="cursor-pointer transition-all duration-200 hover:stroke-blue-400"
                    onMouseEnter={() => setHoveredProvince(province)}
                    onMouseLeave={() => setHoveredProvince(null)}
                    onClick={() => !loading && onProvinceSelect(province)}
                    opacity={loading ? 0.5 : 1}
                  />

                  {/* 文字背景 - 提高可见性 */}
                  {!isSelected && !isHovered && (
                    <rect
                      x={province.centerX - (province.name.length * 4)}
                      y={province.centerY - 12}
                      width={province.name.length * 8}
                      height="12"
                      fill="white"
                      stroke="#E5E7EB"
                      strokeWidth="0.5"
                      rx="2"
                      className="pointer-events-none"
                      opacity="0.9"
                    />
                  )}

                  {/* 省份名称 - 始终显示完整名称 */}
                  <text
                    x={province.centerX}
                    y={province.centerY - 2}
                    textAnchor="middle"
                    fontSize="9"
                    fill={isSelected || isHovered ? 'white' : '#1F2937'}
                    className="pointer-events-none select-none"
                    fontWeight={isSelected ? 'bold' : '600'}
                  >
                    {province.name}
                  </text>

                  {/* 省会城市标记 */}
                  <circle
                    cx={province.centerX}
                    cy={province.centerY + 6}
                    r="2"
                    fill={isSelected || isHovered ? '#FCD34D' : '#EF4444'}
                    className="pointer-events-none"
                    stroke="white"
                    strokeWidth="0.5"
                  />

                  {/* 悬停时高亮显示 */}
                  {isHovered && (
                    <text
                      x={province.centerX}
                      y={province.centerY - 16}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#1F2937"
                      className="pointer-events-none select-none"
                      fontWeight="bold"
                    >
                      {province.name}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* 悬停提示 */}
        {hoveredProvince && !selectedProvince && (
          <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 pointer-events-none z-10">
            <div className="text-sm">
              <div className="font-semibold text-gray-800 dark:text-gray-200">
                {hoveredProvince.name}
              </div>
              <div className="text-gray-600 dark:text-gray-400">
                省会: {hoveredProvince.capital.name}
              </div>
            </div>
          </div>
        )}

        {/* 选中状态显示 */}
        {selectedProvince && (
          <div className="absolute top-4 right-4 bg-blue-500 text-white rounded-lg shadow-lg p-3 z-10">
            <div className="text-sm">
              <div className="font-semibold">
                {selectedProvince.name}
              </div>
              <div className="text-xs">
                省会: {selectedProvince.capital.name}
              </div>
            </div>
          </div>
        )}

        {/* 加载状态遮罩 */}
        {loading && (
          <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 flex items-center justify-center rounded-xl">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
              <p className="text-sm text-gray-600 dark:text-gray-400">加载中...</p>
            </div>
          </div>
        )}
      </div>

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
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <span>省会城市</span>
        </div>
      </div>
    </div>
  );
}