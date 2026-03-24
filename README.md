# 🚀 Dynamock

Dynamock is a flexible and dynamic mock API platform designed to simulate real backend services for testing, development, and automation purposes.

---

## 📌 Features

* ⚡ Dynamic API mocking
* 🔧 Customizable request/response handling
* 🔄 Support for multiple HTTP methods (GET, POST, PUT, DELETE, PATCH)
* 🧪 Ideal for QA automation and integration testing
* 🧩 Easily pluggable into existing systems
* 📊 Configurable response structures and status codes

---

## 🏗️ Architecture

Dynamock acts as an interceptor layer between clients and real services:

Client → Dynamock → (Optional) Real Backend

* Can return mocked responses
* Can forward requests to real APIs
* Can modify requests/responses on the fly

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/dynamock.git
cd dynamock
```

---

### 2. Run the project

#### 🐳 Using Docker

```bash
docker-compose up -d
```

---

## ⚙️ Configuration

Configuration is managed via:

* `application.yml` / `application.properties`
* Environment variables

Example:

```yaml
mock:
  enabled: true
  delay: 100
```

---

## 📡 API Usage

### Create Mock

```http
POST /mock
```

Request:

```json
{
  "path": "/api/test",
  "method": "GET",
  "response": {
    "status": 200,
    "body": {
      "message": "Hello from Dynamock"
    }
  }
}
```

---

### Get Mock

```http
GET /mock
```

---

### Delete Mock

```http
DELETE /mock/{id}
```

---

## 🧪 Use Cases

* QA automation testing
* Microservice isolation
* Contract testing
* Failure simulation (timeouts, errors)
* Load testing preparation

---

## 📁 Project Structure

```
dynamock/
│
├── backend/        # API & core logic
├── frontend/       # Admin UI
├── docker/         # Docker configs
└── docs/           # Documentation
```

---

## 🔐 Authentication (Optional)

Supports integration with authentication providers like Keycloak.

---

## 🛠️ Tech Stack

* Java (Quarkus)
* REST APIs
* Docker
* (Optional) Keycloak for auth

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repo
2. Create a feature branch
3. Commit your changes
4. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👤 Author

Developed by Uğur 🚀

---
