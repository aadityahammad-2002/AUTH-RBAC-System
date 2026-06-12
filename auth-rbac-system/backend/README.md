# 🔐 Auth & RBAC System - Backend

Spring Boot backend for the Auth & RBAC system with JWT authentication and role-based access control.

## 📋 Quick Setup

```bash
# 1. Create MySQL database
CREATE DATABASE auth_rbac_db;

# 2. Update credentials in application.yml
# src/main/resources/application.yml
datasource.url: jdbc:mysql://localhost:3306/auth_rbac_db
datasource.username: root
datasource.password: your_password

# 3. Build and run
mvn clean install
mvn spring-boot:run

# 4. Access Swagger UI
# http://localhost:8080/swagger-ui.html
```

## 🏗️ Architecture

### 1. Security Configuration (`config/SecurityConfig.java`)

**Purpose**: Define who can access what

```
┌─────────────────────────────────────┐
│       SecurityFilterChain            │
├─────────────────────────────────────┤
│ 1. CSRF Disabled (stateless JWT)   │
│ 2. CORS Enabled (frontend allowed)  │
│ 3. Authorization Rules              │
│    - /api/auth/** → Public          │
│    - /api/user/** → ROLE_USER+      │
│    - /api/admin/** → ROLE_ADMIN     │
│ 4. JWT Filter Added (validate token)│
└─────────────────────────────────────┘
```

**Key Concept**: Every HTTP request flows through this chain.

### 2. JWT Flow (`config/JwtUtil.java`)

```
Register/Login
    ↓
Service validates email + password
    ↓
Create JWT with claims (email, role)
    ↓
Sign with secret key (HMAC-SHA256)
    ↓
Return token to client
    ↓
Client sends token in every request
    ↓
JwtAuthFilter validates signature
    ↓
Extract email & role from token
    ↓
Set SecurityContext (tells Spring who is logged in)
```

**Token Structure**:
```
Header.Payload.Signature

Header: {algorithm: HS256}
Payload: {sub: "user@email.com", role: "ROLE_ADMIN", exp: 1234567890}
Signature: HMACSHA256(header.payload, secret)
```

### 3. Authentication Filter (`config/JwtAuthFilter.java`)

```
Incoming Request
    ↓
JwtAuthFilter checks Authorization header: "Bearer <token>"
    ↓
Validate token (signature, expiration)
    ↓
Extract email and role
    ↓
Create UsernamePasswordAuthenticationToken
    ↓
Set in SecurityContext
    ↓
Allow request to proceed
```

### 4. User Entity (`entity/User.java`)

```sql
+----+-------+----------------+----------+----------+--------+
| id | name  | email          | password | role     | active |
+----+-------+----------------+----------+----------+--------+
| 1  | John  | john@gmail.com | $2a$12$... | ROLE_USER| true  |
| 2  | Admin | admin@gmail.com| $2a$12$... | ROLE_ADMIN| true |
+----+-------+----------------+----------+----------+--------+

password = BCrypt hashed (one-way encryption)
role = ENUM (ROLE_USER, ROLE_ADMIN)
```

### 5. Service Layer

**AuthService**:
- `register()` - Create new user
  - Validate input
  - Check email unique
  - Hash password
  - Save to DB
  - Generate JWT
  
- `login()` - Authenticate user
  - Find by email
  - Compare password
  - Generate JWT

**UserService**:
- `getUserProfile()` - Get user info
- `getAllUsers()` - Admin only
- `deleteUser()` - Admin only

## 🔐 Security Concepts

### 1. Password Hashing

```java
// BCrypt: One-way hash with salt
String plainPassword = "MyPassword123";
String hashedPassword = passwordEncoder.encode(plainPassword);
// Result: $2a$12$jBjwdsJdBwnDsRcVTBjQe.uyJU9.uRHfKLPKeVqGqczpZ2BJCk4Ka

// Verification (no decryption!)
boolean matches = passwordEncoder.matches(plainPassword, hashedPassword);
// Compares plain text with hash = true
```

**Why BCrypt?**
- Adaptive: Automatically becomes slower as computers get faster
- Salted: Different hash each time (even same password)
- One-way: Can never be reversed

### 2. JWT Signature

```java
// Signing
SecretKey key = Keys.hmacShaKeyFor(secret.getBytes());
String token = Jwts.builder()
    .setClaims(claims)
    .signWith(key, SignatureAlgorithm.HS256)
    .compact();

// Verification
Jwts.parserBuilder()
    .setSigningKey(key)
    .build()
    .parseClaimsJws(token);  // Throws exception if invalid
```

**Why signature?**
- Prevents token tampering
- Client can't forge tokens
- Only server knows secret key

### 3. Role-Based Access Control

```yaml
Spring Security uses:
hasRole("ADMIN") = true if authority contains "ROLE_ADMIN"

Why "ROLE_" prefix?
- Convention used by Spring Security
- Distinguishes roles from permissions
- Easy to identify in code
```

## 📡 API Endpoints

### Authentication

```
POST /api/auth/register
Request:
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}

Response (201 Created):
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "ROLE_USER"
}

---

POST /api/auth/login
Request:
{
  "email": "john@example.com",
  "password": "SecurePass123"
}

Response (200 OK):
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  ...
}

Error (401 Unauthorized):
{
  "timestamp": "2024-01-15T10:30:00",
  "status": 401,
  "error": "Invalid Credentials",
  "message": "Invalid email or password"
}
```

### User Endpoints

```
GET /api/user/profile
Headers: Authorization: Bearer <token>

Response (200 OK):
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "ROLE_USER",
  "createdAt": "2024-01-15T10:30:00",
  "updatedAt": "2024-01-15T10:30:00"
}
```

### Admin Endpoints

```
GET /api/admin/users
Headers: Authorization: Bearer <token>
        (Must have ROLE_ADMIN)

Response (200 OK):
[
  {
    "id": 1,
    "name": "User 1",
    "email": "user1@example.com",
    "role": "ROLE_USER",
    ...
  },
  {
    "id": 2,
    "name": "Admin",
    "email": "admin@example.com",
    "role": "ROLE_ADMIN",
    ...
  }
]

---

DELETE /api/admin/user/1
Headers: Authorization: Bearer <token>
        (Must have ROLE_ADMIN)

Response (204 No Content) - Empty body
```

## 🧪 Testing with cURL

### 1. Register User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

### 2. Login and Save Token

```bash
TOKEN=$(curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }' | jq -r '.token')

echo $TOKEN
```

### 3. Access Protected Endpoint

```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/user/profile
```

### 4. Try Admin Endpoint (Should Fail with 403)

```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:8080/api/admin/users
  
# Result: 403 Forbidden
```

## ⚙️ Configuration

### application.yml

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/auth_rbac_db
    username: root
    password: root
  
  jpa:
    hibernate:
      ddl-auto: update  # auto-create tables

jwt:
  secret: your-very-long-secret-key-in-base64-format
  expiration: 86400000  # 24 hours in milliseconds

server:
  port: 8080
```

**IMPORTANT**: Generate strong secret in production!

```bash
# Generate base64 secret
openssl rand -base64 32
```

## 📁 File Structure

```
src/main/java/com/authrbac/
├── config/
│   ├── SecurityConfig.java       # Main security configuration
│   ├── JwtUtil.java              # JWT creation & validation
│   ├── JwtAuthFilter.java        # Token validation filter
│   ├── CustomUserDetails.java    # UserDetails implementation
│   └── CustomUserDetailsService.java  # Load user from DB
│
├── controller/
│   ├── AuthController.java       # /api/auth endpoints
│   ├── UserController.java       # /api/user endpoints
│   └── AdminController.java      # /api/admin endpoints
│
├── service/
│   ├── AuthService.java          # Interface
│   └── UserService.java          # Interface
│
├── service/impl/
│   ├── AuthServiceImpl.java       # Implementation
│   └── UserServiceImpl.java       # Implementation
│
├── entity/
│   ├── User.java                 # User JPA entity
│   └── UserRole.java             # Role enum
│
├── dto/
│   ├── RegisterRequest.java
│   ├── LoginRequest.java
│   ├── AuthResponse.java
│   └── UserResponse.java
│
├── repository/
│   └── UserRepository.java       # Database queries
│
├── mapper/
│   └── UserMapper.java           # MapStruct mapper
│
├── exception/
│   ├── GlobalExceptionHandler.java
│   ├── UserNotFoundException.java
│   ├── InvalidCredentialsException.java
│   └── UserAlreadyExistsException.java
│
└── AuthRbacApplication.java      # Main entry point
```

## ⚠️ Debugging Tips

### Problem: 403 Forbidden on user endpoint

```
Cause: User doesn't have ROLE_USER

Solution:
1. Check database: SELECT * FROM users WHERE email='...';
2. Verify role column is ROLE_USER
3. Check JWT contains correct role
4. Verify SecurityConfig authorization rules
```

### Problem: 401 Unauthorized

```
Cause: Token invalid, expired, or missing

Solution:
1. Copy token from login response
2. Use format: Authorization: Bearer <token>
3. Check exp claim: https://jwt.io (paste token)
4. Generate new token if expired
```

### Problem: Password validation failed

```
Cause: Password doesn't meet requirements

Rules:
- Minimum 8 characters
- 1 uppercase letter (A-Z)
- 1 lowercase letter (a-z)
- 1 digit (0-9)

Example: SecurePass123
```

## 🚀 Production Checklist

- [ ] Change JWT secret (never use default!)
- [ ] Use HTTPS (not HTTP)
- [ ] Set `spring.jpa.hibernate.ddl-auto: validate` (don't auto-update)
- [ ] Enable request logging
- [ ] Add rate limiting
- [ ] Use strong MySQL password
- [ ] Configure CORS for production domain only
- [ ] Add monitoring/alerting
- [ ] Set up automated backups
- [ ] Use environment variables for secrets

## 📚 Dependencies

```xml
<dependencies>
    <!-- Spring Boot -->
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
    <artifactId>spring-boot-starter-security</artifactId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
    
    <!-- JWT -->
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>  (0.12.3)
    
    <!-- Database -->
    <groupId>mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>  (8.0.33)
    
    <!-- Utilities -->
    <groupId>org.projectlombok</groupId>
    <artifactId>lombok</artifactId>
    <groupId>org.mapstruct</groupId>
    <artifactId>mapstruct</artifactId>  (1.5.5.Final)
    
    <!-- Documentation -->
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>  (2.0.2)
</dependencies>
```

---

**Happy Coding! 🚀**
