# China Weather Map

A Next.js 16 application displaying weather data for China with interactive maps and real-time weather information.

## Tech Stack

- **Next.js 16** with App Router
- **React 19** with TypeScript
- **Tailwind CSS v4** for styling
- **Recharts** for data visualization
- **Docker** for containerization

## Development

### Prerequisites

- Node.js 22 or later
- npm or yarn
- Weather API key (OpenWeatherMap recommended)
- amap API key

### Getting Started

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment variables:**
```bash
# Create your .env file
cp .env.example .env

# Edit the file with your API keys
nano .env
```

**Required API Keys:**
- **OpenWeatherMap API** (Recommended): Get free key at https://openweathermap.org/api
- **Amap (高德地图) API** (Required for China map): Get free key at https://console.amap.com/dev/

**Amap Setup Instructions:**
1. Visit [Amap Developer Console](https://console.amap.com/dev/)
2. Create an account and complete verification
3. Create a new application
4. Get your Web Service (JS API) key
5. Add the key to your `.env` file:
   ```
   NEXT_PUBLIC_AMAP_KEY=your_amap_key_here
   ```

**OpenWeatherMap API:**
1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Create an account and get your free API key
3. Add to your `.env` file:
   ```
   OPENWEATHER_API_KEY=your_openweather_key_here
   ```

**Note:** Amap (高德地图) is one of the most popular mapping services in China and provides comprehensive map data for Chinese cities and provinces.

1. **Run the development server:**
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Docker Deployment

### Quick Start

1. **Build and run with Docker Compose:**
```bash
docker-compose up app
```

2. **Or build manually:**
```bash
# Set environment variables and build the image
export NEXT_PUBLIC_AMAP_KEY=your_amap_key_here
export OPENWEATHER_API_KEY=your_openweather_key_here
./scripts/docker-build.sh

# Or create a .env file first
echo "NEXT_PUBLIC_AMAP_KEY=your_amap_key_here" > .env
echo "OPENWEATHER_API_KEY=your_openweather_key_here" >> .env
./scripts/docker-build.sh

# Run the container
docker run -p 3000:3000 china-weather-map:latest
```

### Development with Docker

For development with hot reload:
```bash
docker-compose --profile dev up dev
```

### Docker Configuration

- **Base Image**: Node.js 22 Alpine
- **Multi-stage build** for optimized image size
- **Non-root user** for security
- **Standalone output** for production efficiency
- **Port**: 3000

### Environment Variables

- `NODE_ENV` - Application environment (development/production)
- `NEXT_TELEMETRY_DISABLED` - Disable Next.js telemetry (set to 1)
- `OPENWEATHER_API_KEY` - OpenWeatherMap API key for weather data
- `NEXT_PUBLIC_AMAP_KEY` - Amap API key for China mapping functionality

### Quick Start with Docker

1. **Set environment variables:**
```bash
# Either set them in your shell
export OPENWEATHER_API_KEY=your_openweather_key_here
export NEXT_PUBLIC_AMAP_KEY=your_amap_key_here

# Or create a .env file
echo "OPENWEATHER_API_KEY=your_openweather_key_here" >> .env
echo "NEXT_PUBLIC_AMAP_KEY=your_amap_key_here" >> .env
```

2. **Build and run with Docker Compose:**
```bash
docker-compose up app
```

## Production Deployment

### Docker Production

1. Build the production image:
```bash
docker build -t china-weather-map:production .
```

2. Run with proper environment:
```bash
docker run -d \
  --name china-weather-map \
  -p 3000:3000 \
  -e NODE_ENV=production \
  china-weather-map:production
```

### Other Deployment Options

This application can be deployed on:
- **Vercel** (recommended for Next.js apps)
- **AWS ECS** or other container platforms
- **DigitalOcean App Platform**
- Any platform supporting Node.js applications

## Project Structure

```
├── src/                 # Source code directory
│   ├── app/            # Next.js App Router pages and layouts
│   ├── components/     # Reusable React components
│   ├── types/          # TypeScript type definitions
│   └── lib/            # Utility functions and configurations
├── public/             # Static assets
├── scripts/            # Build and deployment scripts
├── Dockerfile          # Docker configuration
├── docker-compose.yml  # Docker Compose configuration
├── next.config.ts      # Next.js configuration
├── tsconfig.json       # TypeScript configuration
├── postcss.config.mjs  # PostCSS configuration
└── eslint.config.mjs   # ESLint configuration
```
