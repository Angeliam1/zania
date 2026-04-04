import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

const app = express();

// Enable Secure Cookies
app.use(helmet());
// Content Security Policy
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    objectSrc: ["'none'"],
    upgradeInsecureRequests: [],
  },
}));
// Strict-Transport-Security
app.use(helmet.hsts({
  maxAge: 63072000, // 2 years in seconds
  includeSubDomains: true,
  preload: true,
}));
// X-Frame-Options
app.use(helmet.frameguard({ action: 'sameorigin' }));
// Enable CORS with restrictions
app.use(cors({
  origin: 'https://yourdomain.com',
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  credentials: true,
}));

// Add other necessary security headers as needed

export default app;