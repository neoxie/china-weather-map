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
# Copy the example environment file
cp env.example .env.local

# Edit the file with your API keys
nano .env.local
```

**Required API Keys:**
- **OpenWeatherMap API** (Recommended): Get free key at https://openweathermap.org/api
- **Amap (高德地图) API** (Required for China map): Get free key at https://console.amap.com/dev/

**Amap Setup Instructions:**
1. Visit [Amap Developer Console](https://console.amap.com/dev/)
2. Create an account and complete verification
3. Create a new application
4. Get your Web Service (JS API) key
5. Add the key to your `.env.local` file:
   ```
   NEXT_PUBLIC_AMAP_KEY=your_amap_key_here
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
# Build the image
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
