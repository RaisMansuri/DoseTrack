import { environment } from '../../../environments/environment';

const isLocalHost =
  typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);

const isPlaceholderApi =
  environment.apiBaseUrl.includes('your-production-api-url') ||
  environment.apiBaseUrl.includes('your-development-api-url');

export const API_BASE_URL = isLocalHost && isPlaceholderApi ? 'http://localhost:4000/api' : environment.apiBaseUrl;
