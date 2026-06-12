# 🔐 Full-Stack Auth & RBAC System

A production-ready authentication and role-based access control system built with **Spring Boot** (Backend) and **React** (Frontend).

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Setup Instructions](#setup-instructions)
- [API Endpoints](#api-endpoints)
- [Key Concepts](#key-concepts)
- [Testing the System](#testing-the-system)
- [Real-World Best Practices](#real-world-best-practices)

---

## 🎯 Project Overview

This system demonstrates a complete authentication and authorization solution with:

- **User Registration** - Secure signup with password validation
- **JWT Authentication** - Stateless token-based auth
- **Role-Based Access Control** - USER and ADMIN roles
- **Protected Routes** - Frontend route protection
- **Role-based UI** - Different interfaces for different roles

### User Roles

| Role | Permissions |
|------|-----------|
| **ROLE_USER** | View own profile, access dashboard |
| **ROLE_ADMIN** | All USER permissions + view all users + delete users |

---

## 🏗️ Architecture

### High-Level Flow

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                      │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ 1. User enters credentials                          │   │
│  │ 2. Submit to API                                    │   │
│  │ 3. Receive JWT token                               │   │
│  │ 4. Store token in localStorage                      │   │
│  │ 5. Add token to every API request (Interceptor)     │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↓
                   HTTP Request
             (Authorization: Bearer <token>)
                          ↓
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND (Spring Boot)                   │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ 1. JwtAuthFilter extracts token from header          │  │
│  │ 2. Validates token signature & expiration            │  │
│  │ 3. Extracts email and role from token               │  │
│  │ 4. Sets SecurityContext (tells Spring who logged in) │  │
│  │ 5. SecurityConfig checks role-based access          │  │
│  │ 6. Controller processes request                      │  │
│  │ 7. Returns response                                  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### Security Layers

```
1. CORS Filter        → Only allow frontend domain
2. JWT Auth Filter    → Validate token & set SecurityContext  
3. Authorization     → Check roles (Spring Security)
4. Password Hashing   → BCrypt (can't reverse, can only verify)
5. HTTPS (Production) → Encrypted communication
```

---

## 🛠️ Tech Stack

### Backend
- **Java 17** - Programming language
- **Spring Boot 3.2** - Framework
- **Spring Security** - Authentication & Authorization
- **JWT (jjwt)** - Token generation & validation
- **Spring Data JPA + Hibernate** - ORM
- **MySQL** - Database
- **Lombok** - Boilerplate reduction
- **MapStruct** - DTO mapping
- **Swagger/OpenAPI** - API documentation

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **React Router v6** - Navigation
- **Axios** - HTTP client
- **Tailwind CSS** - Styling
- **Vite** - Build tool

---

## ⚙️ Setup Instructions

### Prerequisites

- **Java 17+** - Download from openJDK or Oracle
- **Maven 3.6+** - For Building Spring Boot
- **MySQL 8+** - Database
- **Node.js 16+** - For React development
- **npm or yarn** - Package manager

### Step 1: Database Setup

```sql
-- Create database
CREATE DATABASE auth_rbac_db;
CREATE USER 'auth_user'@'localhost' IDENTIFIED BY 'Auth@123456';
GRANT ALL PRIVILEGES ON auth_rbac_db.* TO 'auth_user'@'localhost';
FLUSH PRIVILEGES;
```

### Step 2: Backend Setup

```bash
cd backend

# Update application.yml if using different credentials
# File: src/main/resources/application.yml
# Change datasource.url, username, password

# Build project
mvn clean install

# Run backend
mvn spring-boot:run

# Open Swagger UI
# http://localhost:8080/swagger-ui.html
```

**Change JWT Secret in Production!**
```yaml
# application.yml
jwt:
  secret: generate-a-very-long-random-base64-string-here
```

### Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
# http://localhost:5173
```

---

## 📡 API Endpoints

### Authentication (Public)

```
POST /api/auth/register
- Body: { name, email, password }
- Returns: { token, type: "Bearer", user data }

POST /api/auth/login
- Body: { email, password }
- Returns: { token, type: "Bearer", user data }
```

### User Endpoints (Requires AUTH)

```
GET /api/user/profile
- Returns: Current user profile

GET /api/user/dashboard
- Returns: User dashboard data
```

### Admin Endpoints (Requires ROLE_ADMIN)

```
GET /api/admin/users
- Returns: List of all users

DELETE /api/admin/user/{id}
- Returns: 204 No Content (success)
```

---

## 🧠 Key Concepts

### 1. JWT (JSON Web Token)

```
Header.Payload.Signature

Example:
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyQGVtYWlsLmNvbSIsInJvbGUiOiJST0xFX0FETUluIn0.abc123...
     ↓                           ↓                                                  ↓
  Algorithm                   Claims (email, role, exp)                         Signature
```

**Why JWT?**
- Stateless (no session storage needed)
- Scalable (works with microservices)
- Mobile-friendly

### 2. Password Hashing (BCrypt)

```java
// Registration
String hashedPassword = passwordEncoder.encode(plainTextPassword);
// Stores: $2a$12$...encrypted...  (can't reverse!)

// Login
boolean matches = passwordEncoder.matches(plainTextPassword, hashedPassword);
// Just verifies, doesn't decrypt
```

### 3. Role-Based Access Control

```yaml
# SecurityConfig.java
/api/auth/**     → permitAll()           (anyone)
/api/user/**     → hasAnyRole("USER", "ADMIN")
/api/admin/**    → hasRole("ADMIN")      (admin only)
```

### 4. CORS (Cross-Origin Resource Sharing)

Why needed? Frontend (port 5173) and Backend (port 8080) are different origins.
Browser blocks cross-origin requests unless server allows them.

```java
// SecurityConfig allows these origins
config.setAllowedOrigins(Arrays.asList(
    "http://localhost:5173",
    "http://localhost:3000"
));
```

### 5. Token Interception (Axios)

Every API request automatically includes JWT:

```typescript
// axios interceptor
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
```

---

## 🧪 Testing the System

### Test Case 1: User Registration & Login

1. **Register new user**
   ```bash
   curl -X POST http://localhost:8080/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "name": "John Doe",
       "email": "john@example.com",
       "password": "SecurePass123"
     }'
   ```
   Response:
   ```json
   {
     "token": "eyJhbGciOiJIUzI1NiJ9...",
     "type": "Bearer",
     "id": 1,
     "name": "John Doe",
     "email": "john@example.com",
     "role": "ROLE_USER"
   }
   ```

2. **Save the token and use for requests**
   ```bash
   TOKEN="paste_token_here"
   curl -H "Authorization: Bearer $TOKEN" \
     http://localhost:8080/api/user/profile
   ```

### Test Case 2: Role-Based Access

1. **Try accessing /api/admin/users as ROLE_USER**
   - Result: **403 Forbidden** ✗

2. **Login as ROLE_ADMIN** (manually change role in DB)
   - Then access /api/admin/users
   - Result: **200 OK** ✓

### Test Case 3: Token Expiration

1. **Wait for token to expire** (default: 24 hours)
2. **Make API request**
   - Result: **401 Unauthorized** → Redirect to login

---

## 🔒 Real-World Best Practices

### 1. Password Security

```javascript
// ✓ GOOD: Validate strength
if (password.length < 8) throw Error("Too short");
if (!/[A-Z]/.test(password)) throw Error("Need uppercase");
if (!/\d/.test(password)) throw Error("Need digit");

// ✗ BAD: Accept any password
```

### 2. Error Messages

```java
// ✓ GOOD: Generic for security
throw new InvalidCredentialsException("Invalid email or password");

// ✗ BAD: Reveals whether email exists
throw new Exception("Email not registered");
```

### 3. Token Storage

```typescript
// ✓ GOOD: HttpOnly cookie (in production)
// Browser can't access via JavaScript (XSS protection)

// ✓ ACCEPTABLE: localStorage (this project)
// Simple but vulnerable to XSS

// ✗ BAD: SessionStorage
// Lost on page close = bad UX
```

### 4. HTTPS in Production

```
http://   → NO ENCRYPTION (anyone can see token)
https://  → TLS/SSL (token encrypted in transit)
```

### 5. Secrets Management

```yaml
# ✓ GOOD: Environment variable
jwt.secret=${JWT_SECRET}

# ✗ BAD: Hardcoded in code
jwt.secret: "my-secret-key"  # Exposed in Git!
```

---

## 🚀 Deployment

### Backend (Docker)

```dockerfile
FROM openjdk:17-jdk-slim
COPY target/*.jar app.jar
CMD ["java", "-jar", "app.jar"]
```

### Frontend (Docker)

```dockerfile
FROM node:18 AS build
WORKDIR /app
COPY . .
RUN npm install && npm run build

FROM nginx
COPY --from=build /app/dist /usr/share/nginx/html
```

---

## 📚 File Structure

```
auth-rbac-system/
├── backend/
│   ├── src/main/java/com/authrbac/
│   │   ├── config/              # Security config, JWT, Filters
│   │   ├── controller/          # HTTP endpoints
│   │   ├── service/             # Business logic
│   │   ├── entity/              # Database entities
│   │   ├── dto/                 # Data transfer objects
│   │   ├── repository/          # Database access
│   │   ├── mapper/              # DTO mappers
│   │   └── exception/           # Custom exceptions
│   ├── src/main/resources/
│   │   └── application.yml      # Configuration
│   └── pom.xml                  # Maven dependencies
│
├── frontend/
│   ├── src/
│   │   ├── pages/               # Full-page components
│   │   ├── components/          # Reusable components
│   │   ├── services/            # API calls
│   │   ├── hooks/               # Custom hooks
│   │   ├── contexts/            # Context API
│   │   ├── types/               # TypeScript types
│   │   ├── App.tsx              # Main component
│   │   └── main.tsx             # Entry point
│   ├── package.json             # Dependencies
│   ├── tsconfig.json            # TypeScript config
│   └── vite.config.ts           # Vite config
│
└── docs/                        # Additional documentation
```

---

## 🎓 Learning Outcomes

After completing this project, you'll understand:

1. ✅ How JWT authentication works
2. ✅ Spring Security configuration
3. ✅ Role-based access control (RBAC)
4. ✅ Password hashing and verification
5. ✅ CORS configuration
6. ✅ Frontend JWT storage and usage
7. ✅ Protected routes in React
8. ✅ Production security best practices
9. ✅ Database design for auth systems
10. ✅ Error handling and validation

---

## ⚠️ Common Mistakes & Debugging

### Issue: 401 Unauthorized on API calls

**Solution:**
- Ensure token is extracted from login response
- Token format: `Bearer <token>` (with space)
- Check JWT secret is same in all places
- Verify token hasn't expired

### Issue: 403 Forbidden on admin endpoints

**Solution:**
- Verify user role is ROLE_ADMIN in database
- Check SecurityConfig authorization rules
- Ensure JWT contains correct role claim

### Issue: CORS errors

**Solution:**
- Check frontend URL in SecurityConfig.corsConfigurationSource()
- Verify backend is running on port 8080
- Frontend should be on port 5173

### Issue: Token not persisting after page reload

**Solution:**
- Check localStorage in browser DevTools
- Ensure AuthContext useEffect is loading stored token
- Verify localStorage keys: "authToken", "user"

---

## 📖 Further Reading

- [JWT.io](https://jwt.io/) - JWT documentation
- [Spring Security Docs](https://spring.io/projects/spring-security)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/) - Security best practices

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🤝 Contributing

Feel free to fork, modify, and use this project for learning!

---

**Happy Learning! 🚀**
