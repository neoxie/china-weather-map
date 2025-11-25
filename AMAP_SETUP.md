# 高德地图配置指南

## 获取API密钥

1. 访问 [高德地图开放平台](https://lbs.amap.com/)
2. 注册账号并登录
3. 进入控制台 → 应用管理 → 我的应用
4. 创建新应用或选择现有应用
5. 在应用中添加 Web服务 (JS API) 类型的 Key
6. 复制获取到的 API Key

## 配置方法

### 方法1：使用环境变量 (推荐)

1. 复制 `.env.local.example` 文件为 `.env.local`：

```bash
cp .env.local.example .env.local
```

2. 编辑 `.env.local` 文件，替换为您的API密钥：

```env
NEXT_PUBLIC_AMAP_KEY=your_amap_api_key_here
```

3. 重启开发服务器

### 方法2：直接修改代码

在 `app/page.tsx` 文件中找到以下行：

```javascript
const AMAP_KEY = process.env.NEXT_PUBLIC_AMAP_KEY || 'demo_key';
```

将 `'demo_key'` 替换为您的实际API密钥。

## 功能说明

- ✅ **高德地图集成**：使用真实的高德地图服务
- ✅ **34个省份标记**：所有省会城市位置准确标注
- ✅ **交互式选择**：点击省份标记查看天气
- ✅ **优雅降级**：API密钥无效时自动切换到SVG地图
- ✅ **错误处理**：完善的错误提示和日志
- ✅ **响应式设计**：适配不同屏幕尺寸

## 故障排除

### 地图无法加载

1. **检查API密钥**：确保API密钥正确且有效
2. **检查网络**：确保能访问 `webapi.amap.com`
3. **查看浏览器控制台**：查看详细错误信息
4. **检查域名白名单**：在高德控制台中添加您的域名

### 使用备用地图

如果高德地图加载失败，系统会自动：
1. 显示错误提示
2. 提供"使用备用地图"按钮
3. 切换到功能完整的SVG地图

## 开发提示

- API密钥包含敏感信息，请勿提交到版本控制系统
- 测试时可以使用 `demo_key` 进行基本功能验证
- 生产环境必须使用您自己的API密钥

## 相关文档

- [高德地图JavaScript API文档](https://lbs.amap.com/api/javascript-api/guide/overview)
- [高德地图Key获取指南](https://lbs.amap.com/api/javascript-api/guide/create-project/get-key)