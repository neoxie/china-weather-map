#!/bin/bash

# Docker build script for Next.js application

set -e

echo "🐳 Building Docker image for China Weather Map..."

# Get the current version from package.json
VERSION=$(node -p "require('./package.json').version")
IMAGE_NAME="china-weather-map"
TAG="v${VERSION}"

echo "📦 Version: ${VERSION}"
echo "🏷️  Image tag: ${TAG}"

# Build the Docker image
docker build -t ${IMAGE_NAME}:${TAG} .
docker tag ${IMAGE_NAME}:${TAG} ${IMAGE_NAME}:latest

echo "✅ Docker image built successfully!"
echo "🚀 Run with: docker run -p 3000:3000 ${IMAGE_NAME}:${TAG}"
echo "🏷️  Available tags:"
echo "   - ${IMAGE_NAME}:${TAG}"
echo "   - ${IMAGE_NAME}:latest"