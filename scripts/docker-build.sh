#!/bin/bash

# Docker build script for Next.js application

set -e

echo "🐳 Building Docker image for China Weather Map..."

# Check for required environment variables
if [ -z "$NEXT_PUBLIC_AMAP_KEY" ]; then
  echo "⚠️  Warning: NEXT_PUBLIC_AMAP_KEY not set"
  echo "💡 Set it with: export NEXT_PUBLIC_AMAP_KEY=your_amap_key"
fi

if [ -z "$OPENWEATHER_API_KEY" ]; then
  echo "⚠️  Warning: OPENWEATHER_API_KEY not set"
  echo "💡 Set it with: export OPENWEATHER_API_KEY=your_openweather_key"
fi

# Get the current version from package.json
VERSION=$(node -p "require('./package.json').version")
IMAGE_NAME="china-weather-map"
TAG="v${VERSION}"

echo "📦 Version: ${VERSION}"
echo "🏷️  Image tag: ${TAG}"
echo "🔑 Using environment variables:"
echo "   - NEXT_PUBLIC_AMAP_KEY: ${NEXT_PUBLIC_AMAP_KEY:+[SET]}"
echo "   - OPENWEATHER_API_KEY: ${OPENWEATHER_API_KEY:+[SET]}"

# Build the Docker image with build arguments
docker build \
  --build-arg NEXT_PUBLIC_AMAP_KEY="${NEXT_PUBLIC_AMAP_KEY}" \
  --build-arg OPENWEATHER_API_KEY="${OPENWEATHER_API_KEY}" \
  -t ${IMAGE_NAME}:${TAG} .
docker tag ${IMAGE_NAME}:${TAG} ${IMAGE_NAME}:latest

echo "✅ Docker image built successfully!"
echo "🚀 Run with: docker run -p 3000:3000 ${IMAGE_NAME}:${TAG}"
echo "🏷️  Available tags:"
echo "   - ${IMAGE_NAME}:${TAG}"
echo "   - ${IMAGE_NAME}:latest"