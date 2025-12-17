# WhatsApp Web Clone

A full-stack WhatsApp Web clone built with a modern monorepo architecture using Turborepo.

## Tech Stack

- **Frontend**: React + Next.js (App Router, TypeScript)
- **Backend**: Node.js + Express (TypeScript)
- **Database**: MongoDB + Mongoose
- **Realtime**: Socket.io
- **Authentication**: JWT
- **Monorepo**: Turborepo + npm workspaces

## Project Structure

```
whatsapp-clone/
├── apps/
│   ├── web/          # Next.js frontend application
│   └── api/           # Express backend API server
├── packages/
│   ├── shared/        # Shared types, utilities, and constants
│   ├── tsconfig/      # Shared TypeScript configurations
│   └── eslint-config/ # Shared ESLint configurations
├── package.json       # Root workspace configuration
├── turbo.json         # Turborepo pipeline configuration
└── README.md
```

## Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB (local or cloud instance)

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables** (see Environment Variables section below)

3. **Run development servers**:
   ```bash
   npm run dev
   ```

   This will start all apps in development mode using Turborepo's pipeline.

## Available Scripts

### Root Level

- `npm run build` - Build all apps and packages
- `npm run dev` - Start all apps in development mode
- `npm run lint` - Lint all apps and packages
- `npm run type-check` - Type-check all TypeScript code
- `npm run format` - Format all code with Prettier
- `npm run format:check` - Check code formatting
- `npm run clean` - Clean all build artifacts and node_modules

### App/Package Level

Each app and package can have its own scripts. Run them from the root using Turborepo:

```bash
# Run a specific task for a specific app
turbo run build --filter=web
turbo run dev --filter=api
```

## Environment Variables

### Strategy

Environment variables are managed per application:

- **Root level**: Shared variables (if any) go in root `.env` file
- **App-specific**: Each app has its own `.env.local` file
  - `apps/web/.env.local` - Frontend environment variables
  - `apps/api/.env.local` - Backend environment variables

### Backend API (`apps/api/.env.local`)

```env
# Database
MONGODB_URI=mongodb://localhost:27017/whatsapp-clone

# JWT Authentication
JWT_SECRET=your-secret-key-here-change-in-production
JWT_EXPIRES_IN=7d

# Server
PORT=3001
NODE_ENV=development

# CORS (if needed)
CORS_ORIGIN=http://localhost:3000
```

### Frontend Web App (`apps/web/.env.local`)

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# Socket.io
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

### Important Notes

- Never commit `.env` or `.env.local` files to version control
- Use `.env.example` files as templates (to be created in later phases)
- For production, use your hosting platform's environment variable management
- `NEXT_PUBLIC_*` prefix is required for Next.js to expose variables to the browser

## Development Workflow

1. **Start MongoDB** (if running locally):
   ```bash
   mongod
   ```

2. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

3. **Set up environment variables** for each app

4. **Run development servers**:
   ```bash
   npm run dev
   ```

5. **Make changes** - Turborepo will automatically rebuild affected packages

6. **Run linting and type-checking**:
   ```bash
   npm run lint
   npm run type-check
   ```

## Shared Packages

### `@packages/tsconfig`

Shared TypeScript configurations:
- `base.json` - Base configuration with moderate strictness
- `nextjs.json` - Next.js-specific configuration
- `node.json` - Node.js/Express-specific configuration

### `@packages/eslint-config`

Shared ESLint configurations:
- `base.js` - Base ESLint rules
- `nextjs.js` - Next.js-specific rules
- `node.js` - Node.js-specific rules

### `@packages/shared`

Shared types, utilities, and constants used across frontend and backend.

## Turborepo Pipeline

The `turbo.json` file defines the build pipeline:

- **build**: Depends on dependencies, outputs build artifacts
- **dev**: Long-running development servers (no cache)
- **lint**: Linting with dependency awareness
- **type-check**: TypeScript validation
- **clean**: Clean build artifacts

Turborepo automatically:
- Caches build outputs for faster rebuilds
- Runs tasks in parallel when possible
- Respects task dependencies
- Only rebuilds what changed

## Code Quality

- **TypeScript**: Moderate strictness (key checks enabled)
- **ESLint**: Consistent linting rules across all packages
- **Prettier**: Automatic code formatting
- **EditorConfig**: Consistent editor settings

## Phase Status

- ✅ **Phase 1**: Monorepo & Tooling Setup (Complete)
- ⏳ **Phase 2**: Backend Foundation (Express + MongoDB) - Next
- ⏳ **Phase 3**: Authentication System
- ⏳ **Phase 4**: Chat & Message Data Models
- ⏳ **Phase 5**: Realtime Messaging (Socket.io)
- ⏳ **Phase 6**: Frontend Foundation (Next.js)
- ⏳ **Phase 7**: Chat UI & Realtime Integration
- ⏳ **Phase 8**: Hardening & Developer Experience

## Troubleshooting

### Workspace package resolution issues

If you encounter module resolution errors:
1. Delete `node_modules` and package-lock.json
2. Run `npm install` again
3. Verify workspace references use `*` in package.json files (npm workspaces don't use `workspace:*` protocol)

### TypeScript errors

Ensure each app extends the correct tsconfig:
- Next.js apps: `@packages/tsconfig/nextjs.json`
- Node.js apps: `@packages/tsconfig/node.json`

### Build cache issues

Clear Turborepo cache:
```bash
npm run clean
# or
rm -rf .turbo
```

## License

Private project - All rights reserved

