import dotenv from 'dotenv';
dotenv.config();

const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
const frontendUrls = (process.env.FRONTEND_URLS || '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

if (!frontendUrls.includes(frontendUrl)) {
  frontendUrls.unshift(frontendUrl);
}

export const config = {
  PORT: process.env.PORT || 4000,
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || 'access_secret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'refresh_secret',
  FRONTEND_URL: frontendUrl,
  FRONTEND_URLS: frontendUrls,
  NODE_ENV: process.env.NODE_ENV || 'development',
  CULQI: {
    PUBLIC_KEY: process.env.CULQI_PUBLIC_KEY || '',
    SECRET_KEY: process.env.CULQI_SECRET_KEY || '',
    API_URL: process.env.CULQI_API_URL || 'https://api.culqi.com/v2',
  },
  SMTP: {
    HOST: process.env.SMTP_HOST || '',
    PORT: Number(process.env.SMTP_PORT) || 587,
    USER: process.env.SMTP_USER || '',
    PASS: process.env.SMTP_PASS || '',
  },
};
