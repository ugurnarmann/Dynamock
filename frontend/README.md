# DynamockUI

MockDashboard, test otomasyonunda kullanılan mock verilerinin yönetimi, izlenmesi ve kontrolü için geliştirilmiş bir web tabanlı araçtır.

## Prodüksiyon Deployment Kılavuzu

### Ortam Değişkenleri

Uygulamanın prodüksiyonda doğru çalışması için aşağıdaki ortam değişkenlerini yapılandırmanız gerekmektedir:

- `VITE_API_URL`: API sunucusunun URL'si (örn: https://api.dynamock.com)
- `VITE_SSO_URL`: SSO/Keycloak sunucusunun URL'si (örn: https://sso.dynamock.com/realms/sso/protocol/openid-connect/auth)

### Koyeb Deploy Adımları

1. Koyeb hesabınıza giriş yapın
2. Yeni bir servis oluşturun
3. GitHub repo'nuzu seçin
4. Docker build seçeneğini kullanın
5. Ortam değişkenlerini ayarlayın:
   - `VITE_API_URL`
   - `VITE_SSO_URL`
6. Deploy butonuna tıklayın

Örnek Koyeb yapılandırması:

```yaml
name: dynamock-ui
service:
  name: dynamock-ui
  type: web
  env:
    - key: VITE_API_URL
      value: "https://api.dynamock.com"
    - key: VITE_SSO_URL
      value: "https://sso.dynamock.com/realms/sso/protocol/openid-connect/auth"
  ports:
    - port: 3000
      protocol: http
  build:
    buildCommand: npm install && npm run build
    runCommand: npm start
```

### Dockerfile ile Deployment

```bash
# Build the Docker image, pass environment variables
docker build \
  --build-arg VITE_API_URL=https://api.dynamock.com \
  --build-arg VITE_SSO_URL=https://sso.dynamock.com/realms/sso/protocol/openid-connect/auth \
  -t dynamock-ui .

# Run the container with environment variables
docker run -p 3000:3000 \
  -e VITE_API_URL=https://api.dynamock.com \
  -e VITE_SSO_URL=https://sso.dynamock.com/realms/sso/protocol/openid-connect/auth \
  dynamock-ui
```

### Docker Compose ile Deployment

```bash
# Set environment variables
export VITE_API_URL=https://api.dynamock.com
export VITE_SSO_URL=https://sso.dynamock.com/realms/sso/protocol/openid-connect/auth

# Run with Docker Compose
docker-compose up -d
```

## Sorun Giderme

### Keycloak Bağlantısı

Eğer Keycloak'a bağlantıda sorun yaşıyorsanız:

1. Tarayıcı konsolunu açın ve login sırasında `Kullanılacak Keycloak URL:` logunu kontrol edin.
2. Bu URL'nin doğru olduğundan emin olun, localhost içermemelidir.
3. Docker içindeki ortam değişkenlerini kontrol edin: `docker exec -it container_id env | grep VITE`
4. Server.js loglarını inceleyin: `docker logs container_id`

### MIME Tipi Sorunları

JS modüllerinin yüklenmesinde sorun yaşarsanız, nginx.conf dosyasındaki MIME tiplerini kontrol edin ve server.js dosyasındaki content-type ayarlarını gözden geçirin. 