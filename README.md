# AI Consultancy - Deployment Package

## Contents

```
deploy/
├── frontend/          # Angular production build (static files)
├── backend/           # Node.js Express API
│   ├── src/          # Source code
│   ├── package.json  # Dependencies
│   ├── Dockerfile    # Docker build config
│   └── .env.example  # Environment variables template
├── docker-compose.yml # Docker orchestration
├── nginx.conf         # Nginx configuration
└── README.md          # This file
```

## Deployment Options

### Option 1: Docker Compose (Recommended)

1. **Prerequisites**: Docker and Docker Compose installed

2. **Configure environment**:
   ```bash
   cd deploy
   cp backend/.env.example backend/.env
   # Edit backend/.env with your production values
   ```

3. **Start services**:
   ```bash
   docker-compose up -d
   ```

4. **Access the application**:
   - Frontend: http://localhost
   - API: http://localhost/api

### Option 2: Manual Deployment

#### Frontend (Static Hosting)

Deploy the `frontend/` folder to any static hosting service:
- **Nginx/Apache**: Copy files to web root
- **AWS S3 + CloudFront**: Upload to S3, configure CloudFront
- **Vercel/Netlify**: Connect and deploy
- **Firebase Hosting**: `firebase deploy`

Important: Configure URL rewrites for Angular routing (all routes → index.html)

#### Backend (Node.js Server)

1. **Upload files**:
   ```bash
   scp -r backend/* user@server:/var/www/api/
   ```

2. **Install dependencies**:
   ```bash
   cd /var/www/api
   npm ci --only=production
   ```

3. **Configure environment**:
   ```bash
   cp .env.example .env
   nano .env  # Edit with production values
   ```

4. **Run with PM2**:
   ```bash
   npm install -g pm2
   pm2 start src/index.js --name ai-consultancy-api
   pm2 save
   pm2 startup
   ```

### Option 3: Cloud Platform Deployment

#### AWS (Elastic Beanstalk)
- Frontend: S3 + CloudFront
- Backend: Elastic Beanstalk Node.js environment

#### Google Cloud Platform
- Frontend: Cloud Storage + Cloud CDN
- Backend: Cloud Run or App Engine

#### Azure
- Frontend: Static Web Apps
- Backend: App Service

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | production |
| `JWT_SECRET` | JWT signing key | (required) |
| `CORS_ORIGINS` | Allowed origins | (required) |

## Production Checklist

- [ ] Set strong `JWT_SECRET`
- [ ] Configure `CORS_ORIGINS` with your domain
- [ ] Enable HTTPS (SSL/TLS certificates)
- [ ] Set up database backups
- [ ] Configure monitoring/logging
- [ ] Set up CI/CD pipeline

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check |
| POST | /api/auth/login | User login |
| POST | /api/auth/logout | User logout |
| GET | /api/auth/verify | Verify token |
| GET | /api/pages | Get all pages |
| GET | /api/pages/:slug | Get page by slug |
| PUT | /api/pages/:slug | Update page (protected) |
| GET | /api/pricing | Get pricing plans |
| PUT | /api/pricing/:id | Update pricing (protected) |
| POST | /api/contact | Submit contact form |
| GET | /api/contact | Get submissions (protected) |
| POST | /api/chat | Chat with AI assistant |

## Support

For issues or questions, please open an issue in the repository.
