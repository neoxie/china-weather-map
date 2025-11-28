# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 application using React 19, built with the App Router architecture. The project uses TypeScript, Tailwind CSS v4, and ESLint for code quality.

## Development Commands

### Core Development
- `npm run dev` - Start development server on http://localhost:3000
- `npm run build` - Build production application
- `npm run start` - Start production server
- `npm run lint` - Run ESLint to check code quality

### Package Management
- `npm install` - Install dependencies
- `npm run <script>` - Run any script defined in package.json

## Architecture

### Project Structure
- **App Router**: Uses Next.js 13+ App Router with file-based routing
- **Root Layout**: `src/app/layout.tsx` defines global layout with Geist fonts
- **Pages**: Route components in `src/app/` directory using file-based routing
- **Styles**: Global CSS with Tailwind CSS v4 and custom CSS variables
- **Source Organization**: All source code organized under `src/` directory for better separation from configuration files

### Key Technologies
- **Next.js 16**: React framework with App Router
- **React 19**: Latest React version
- **TypeScript**: Static typing with strict mode enabled
- **Tailwind CSS v4**: Utility-first CSS framework with PostCSS integration
- **ESLint**: Code linting with Next.js recommended configurations
- **API Calling**: Use built-in fetch function instead of axios

### Styling Architecture
- **CSS Variables**: Custom properties for theming (light/dark mode support)
- **Tailwind Integration**: Uses `@tailwindcss/postcss` plugin
- **Font System**: Geist Sans and Geist Mono fonts from Google Fonts
- **Dark Mode**: Automatic dark mode detection via `prefers-color-scheme`

### TypeScript Configuration
- **Path Aliases**: `@/*` maps to `src/` directory for clean imports
- **Strict Mode**: Enabled for better type safety
- **Next.js Plugin**: Integrated for optimal Next.js TypeScript support
- **Src Directory**: All source code organized under `src/` for better project structure

## Development Patterns

### Component Structure
- Use React functional components with TypeScript interfaces
- Leverage Tailwind CSS classes for styling
- Follow Next.js App Router conventions for routing

### Code Organization
- App Router: File-based routing in `src/app/` directory
- Static assets: Place in `public/` directory
- Global styles: Define in `src/app/globals.css`
- Layout components: Use nesting layouts in App Router
- Components: Reusable UI components in `src/components/` directory
- Type definitions: TypeScript interfaces and types in `src/types/` directory
- Types and utilities: `src/lib/`

### Import Patterns
- Use `@/*` path alias for clean internal imports
- Next.js Image component for optimized images
- Font imports from `next/font/google` for performance

## Type Definitions Organization

### Directory Structure
```
src/
├── app/              # Next.js App Router pages and layouts
├── components/       # Reusable UI components
├── lib/             # Utility functions and services
├── types/           # TypeScript type definitions
│   ├── index.ts     # Central export file for clean imports
│   ├── weather.ts   # Weather-related types (API responses, data models)
│   ├── map.ts      # Map and geography-related types (City, Province, AMap)
│   ├── ui.ts        # UI component types (when needed)
│   └── api.ts       # API request/response types (when needed)
└── ...
```

### Type Organization Principles

#### Single Responsibility
- Each type file should focus on a specific domain (weather, map, UI, etc.)
- Keep related types grouped together
- Avoid mixing unrelated types in the same file

#### Naming Conventions
- Use PascalCase for interface names (`WeatherData`, `CityInfo`)
- Use descriptive names that clearly indicate purpose
- Group related types logically within files

#### Import Patterns
```typescript
// ✅ Recommended: Import specific types from domain files
import { WeatherData, ForecastDay } from '@/types/weather';
import { City, Province } from '@/types/map';

// ✅ Also acceptable: Import from central index file
import { WeatherData, City } from '@/types';

// ✅ Re-export from lib/types for backward compatibility
export type { WeatherData } from '@/types/weather';
```

#### Global Type Declarations
- Place global type declarations (like Window interface extensions) in relevant domain files
- Use `declare global` blocks for extending global types
- Export empty object to mark files as modules: `export {}`

### Component Organization Standards

#### Components Directory Structure
```
src/components/
├── ChinaMap.tsx
├── TemperatureChart.tsx
├── WeatherCard.tsx
└── ...
```

#### Component Best Practices
- **Single Purpose**: Each component should have one clear responsibility
- **TypeScript First**: Always define interfaces for props and state
- **Client/Server Boundaries**: Use `'use client'` directive explicitly
- **Styling**: Leverage Tailwind CSS classes for consistent styling
- **Testing**: Components should be easily testable and isolated

#### Component File Structure
```typescript
'use client'; // For client components

import { useState, useEffect } from 'react';
import { ComponentProps } from '@/types/ui'; // Import relevant types

interface ComponentSpecificProps {
  // Component-specific prop types
}

export default function ComponentName({
  prop1,
  prop2
}: ComponentSpecificProps & ComponentProps) {
  // Component implementation
}
```

## Logging Best Practices

### 🚫 Prohibited Practices
- **DO NOT** use `console.log()`, `console.error()`, `console.warn()` in production code
- **DO NOT** use other console methods directly in components or API routes
- **DO NOT** log sensitive information like passwords, tokens, or personal data

### ✅ Recommended Practices

#### Logging Implementation
- **USE** the custom logger from `@/lib/logger` for all logging needs
- **USE** structured logging with context objects for better observability
- **USE** appropriate log levels: `debug`, `info`, `warn`, `error`

#### API Route Logging
```typescript
import logger from '@/lib/logger';

export async function GET(request: Request) {
  logger.apiRequest('GET', '/api/data', { userId });

  try {
    const data = await fetchData();
    logger.apiResponse('GET', '/api/data', 200, 150, { itemCount: data.length });
    return NextResponse.json(data);
  } catch (error) {
    logger.apiError('GET', '/api/data', error.message, 500);
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 });
  }
}
```

#### Client-Side Component Logging
```typescript
'use client';
import { useEffect } from 'react';
import logger from '@/lib/logger';

export default function MyComponent({ data }) {
  useEffect(() => {
    logger.debug('Component mounted', { componentName: 'MyComponent', dataCount: data.length });
  }, [data]);

  const handleClick = () => {
    logger.info('Button clicked', { componentName: 'MyComponent' });
    // Handle click
  };
}
```

### Production Considerations
- All logs are automatically formatted as JSON in production
- Sensitive data is automatically filtered
- Log levels are respected (debug logs are filtered out in production)
- Structured context is maintained for better log analysis

## MCP Tools
- Context7 MCP - Use to fetch updated documentation for libraries and frameworks like Next.js, Tailwind CSS, Shadcn and Radix-UI