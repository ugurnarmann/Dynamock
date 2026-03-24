import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Çevre değişkenlerini kontrol et ve debug bilgisi yazdır
const apiUrl = process.env.VITE_API_URL || 'http://localhost:1907';
const ssoUrl = process.env.VITE_SSO_URL || 'http://localhost:8080/realms/sso/protocol/openid-connect/auth';

console.log('========== ENVIRONMENT VARIABLES ==========');
console.log('API URL from environment:', apiUrl);
console.log('SSO URL from environment:', ssoUrl);
console.log('==========================================');

const app = express();

// JavaScript dosyalarını doğrudan serve et
app.get('*.js', (req, res, next) => {
  const jsPath = join(__dirname, 'dist', req.path);
  
  if (fs.existsSync(jsPath)) {
    res.set('Content-Type', 'application/javascript');
    res.sendFile(jsPath);
  } else {
    next();
  }
});

// CSS dosyalarını doğrudan serve et
app.get('*.css', (req, res, next) => {
  const cssPath = join(__dirname, 'dist', req.path);
  
  if (fs.existsSync(cssPath)) {
    res.set('Content-Type', 'text/css');
    res.sendFile(cssPath);
  } else {
    next();
  }
});

// Statik dosyalar için MIME tiplerini ayarla
app.use(express.static(join(__dirname, 'dist'), {
  setHeaders: (res, filePath) => {
    if (path.extname(filePath) === '.js') {
      res.setHeader('Content-Type', 'application/javascript');
    } else if (path.extname(filePath) === '.css') {
      res.setHeader('Content-Type', 'text/css');
    } else if (path.extname(filePath) === '.html') {
      res.setHeader('Content-Type', 'text/html');
    }
  }
}));

// Tüm diğer istekleri index.html'e yönlendir
app.get('*', (req, res) => {
  // Statik dosyaları atlayalım ve sadece uygulamanın route'larını ele alalım
  if (req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
    return res.status(404).send('File not found');
  }

  // index.html dosyasını oku
  const indexPath = join(__dirname, 'dist', 'index.html');
  let html = fs.readFileSync(indexPath, 'utf8');
  
  // Çalışma zamanı çevre değişkenlerini tanımla
  const runtimeConfig = {
    VITE_API_URL: apiUrl,
    VITE_SSO_URL: ssoUrl
  };
  
  console.log('Injecting runtime config:', JSON.stringify(runtimeConfig));
  
  // HTML'e çalışma zamanı çevre değişkenlerini ekle (auth pre-check olmadan)
  html = html.replace(
    '<head>',
    `<head>
    <script>
      window.__RUNTIME_CONFIG__ = ${JSON.stringify(runtimeConfig)};
      console.log('Runtime config loaded:', window.__RUNTIME_CONFIG__);
    </script>`
  );
  
  res.send(html);
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
  console.log(`API URL: ${apiUrl}`);
  console.log(`SSO URL: ${ssoUrl}`);
}); 