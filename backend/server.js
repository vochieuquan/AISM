const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
const frontendDistPath = path.join(__dirname, '../frontend/dist');
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.NODE_ENV === 'production') {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required in production.');
  }
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('Set JWT_SECRET to a random value with at least 32 characters.');
  }
}

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      baseUri: ["'self'"],
      fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
      objectSrc: ["'none'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
    },
  },
}));

if (allowedOrigins.length > 0) {
  app.use(cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const error = new Error('Origin is not allowed by CORS.');
      error.status = 403;
      return callback(error);
    },
  }));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const databaseReady = mongoose.connection.readyState === 1;
  res.status(databaseReady ? 200 : 503).json({
    success: databaseReady,
    status: databaseReady ? 'ok' : 'database-unavailable',
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/flower-prices', require('./routes/flowerPrices'));
app.use('/api/flower-estimates', require('./routes/flowerEstimates'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/upload', require('./routes/upload'));

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'Không tìm thấy API này.' });
});

app.get('/robots.txt', (req, res) => {
  const siteUrl = `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
});

app.get('/sitemap.xml', async (req, res) => {
  const siteUrl = `${req.protocol}://${req.get('host')}`;
  try {
    const Product = require('./models/Product');
    const products = await Product.find().select('_id updatedAt').lean();
    const entries = [
      `<url><loc>${siteUrl}/</loc></url>`,
      ...products.map((product) => (
        `<url><loc>${siteUrl}/product/${product._id}</loc><lastmod>${new Date(product.updatedAt).toISOString().slice(0, 10)}</lastmod></url>`
      )),
    ];
    return res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries.join('')}</urlset>`);
  } catch (error) {
    console.error('Sitemap generation failed:', error);
    return res.status(503).type('text/plain').send('Sitemap temporarily unavailable.');
  }
});

if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath, {
    maxAge: '1d',
    setHeaders(response, filePath) {
      if (filePath.endsWith(`${path.sep}index.html`)) response.setHeader('Cache-Control', 'no-cache');
    },
  }));
  app.get('*', (req, res) => {
    if (path.extname(req.path)) {
      return res.status(404).send('Không tìm thấy tệp.');
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.status(503).send('Frontend chưa được build. Chạy npm run build để tạo frontend/dist.');
  });
}

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message: status >= 500
      ? 'Đã xảy ra lỗi máy chủ. Vui lòng thử lại.'
      : status === 413
        ? 'Ảnh tải lên tối đa 5 MB.'
        : err.message,
  });
});

const start = async () => {
  await connectDB();

  const port = Number(process.env.PORT) || 5000;
  const server = app.listen(port, () => {
    console.log(`Flower Shop server listening on port ${port}.`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Closing server.`);
    server.close(() => {
      const mongoose = require('mongoose');
      mongoose.connection.close(false).finally(() => process.exit(0));
    });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
};

if (require.main === module) {
  start().catch((error) => {
    console.error(`Server startup failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = app;
