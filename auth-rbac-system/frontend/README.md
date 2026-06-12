# 🎨 Auth & RBAC System - Frontend

React + TypeScript frontend for the Auth & RBAC system with modern UI and secure JWT handling.

## 📋 Quick Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open browser
# http://localhost:5173
```

## 🏗️ Architecture

### 1. App Flow

```
App (Router)
    ↓
AuthProvider (Global Auth State)
    ↓
Routes (Protected/Public)
    ├── Public: Login, Register, Home
    ├── Protected: Dashboard
    └── Admin-Only: Admin Users
```

### 2. Authentication Flow

```
1. User enters email/password
    ↓
2. Submit to Backend /api/auth/login
    ↓
3. Backend validates & returns JWT token
    ↓
4. Frontend receives token
    ↓
5. Save to localStorage
    ↓
6. Save user info to context state
    ↓
7. Redirect to dashboard
    ↓
8. On every API call: Add token to header
    ↓
9. Backend validates token & processes request
```

### 3. Token Management

```typescript
// Where token is stored
localStorage.getItem('authToken')  // JWT token
localStorage.getItem('user')       // User data

// How it's added to requests
axios.interceptor → Authorization: Bearer <token>

// What happens when token expires
401 Unauthorized → Clear localStorage → Redirect to login
```

### 4. Context API (AuthContext)

```
AuthProvider wraps entire app
    ↓
Provides AuthContextType
    {
      user: User | null
      token: string | null
      isAuthenticated: boolean
      login: (email, password) => Promise
      register: (name, email, password) => Promise
      logout: () => void
      isAdmin: boolean
    }
    ↓
Access anywhere with useAuth() hook
```

## 🎯 Component Structure

### Pages

| Page | Route | Role | Purpose |
|------|-------|------|---------|
| **HomePage** | `/` | Public | Welcome & navigation |
| **LoginPage** | `/login` | Public | User login |
| **RegisterPage** | `/register` | Public | New user signup |
| **DashboardPage** | `/dashboard` | ROLE_USER+ | User dashboard |
| **AdminUsersPage** | `/admin/users` | ROLE_ADMIN | User management |

### Components

| Component | Purpose | Props |
|-----------|---------|-------|
| **Navbar** | Top navigation | - |
| **ProtectedRoute** | Route guard | children, requiredRole |
| **RoleBasedComponent** | Conditional render | children, requiredRoles, fallback |

### Services

| Service | Purpose | Methods |
|---------|---------|---------|
| **api.ts** | HTTP client | authAPI, userAPI, adminAPI |
| **useAuth** | Auth hook | login, register, logout, user, token |

## 🔐 Security Implementation

### 1. JWT Storage

```typescript
// Save after login
localStorage.setItem('authToken', token);
localStorage.setItem('user', JSON.stringify(userData));

// Load on app start
useEffect(() => {
    const token = localStorage.getItem('authToken');
    const user = localStorage.getItem('user');
    // Set state
}, []);

// Clear on logout
localStorage.removeItem('authToken');
localStorage.removeItem('user');
```

### 2. Request Interceptor

```typescript
// Every request automatically includes token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});
```

### 3. Response Interceptor

```typescript
// Handle 401: Token expired
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear auth
            localStorage.removeItem('authToken');
            // Redirect to login
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);
```

### 4. Protected Routes

```tsx
// Wrap component in ProtectedRoute
<ProtectedRoute requiredRole="ROLE_ADMIN">
    <AdminPage />
</ProtectedRoute>

// Behavior:
// ✓ Authenticated + has role → Render component
// ✓ Authenticated + wrong role → Redirect to unauthorized
// ✗ Not authenticated → Redirect to login
```

### 5. Role-Based UI

```tsx
// Only show for admins
<RoleBasedComponent requiredRoles={['ROLE_ADMIN']}>
    <AdminPanel />
</RoleBasedComponent>

// With fallback
<RoleBasedComponent 
    requiredRoles={['ROLE_ADMIN']}
    fallback={<p>Admin only</p>}
>
    <AdminPanel />
</RoleBasedComponent>
```

## 🧪 Testing Scenarios

### Scenario 1: New User Registration

```
1. Click Register
2. Enter name: "John Doe"
3. Enter email: "john@example.com"
4. Enter password: "SecurePass123"
   (Must: 8+ chars, uppercase, lowercase, digit)
5. Submit
6. Backend creates user with ROLE_USER
7. Returns JWT
8. Frontend saves token → Redirects to dashboard
```

### Scenario 2: Login as User

```
1. Click Login
2. Enter email
3. Enter password
4. Submit
5. Backend validates email + password
6. Returns JWT with ROLE_USER
7. Frontend saves token
8. Redirects to dashboard
9. Can access /api/user/profile
10. Cannot access /api/admin/users → 403 Forbidden
```

### Scenario 3: Login as Admin

```
1. Login with admin account
2. Token has ROLE_ADMIN
3. Dashboard shows admin options
4. Can access /admin/users page
5. Can delete users
6. Can view all users
```

### Scenario 4: Token Expiration

```
1. Login → Get token (expires in 24 hours)
2. Wait 24+ hours (or mock expiration)
3. Make API request
4. Backend returns 401 Unauthorized
5. Frontend catches error
6. Clears localStorage
7. Redirects to login
8. User re-authenticates
```

## 🛠️ Key Files Explained

### `src/types/index.ts`

```typescript
// Type definitions for entire app
export interface User {
  id: number;
  name: string;
  email: string;
  role: 'ROLE_USER' | 'ROLE_ADMIN';
}

// Strongly typed API
authAPI.login(loginRequest): Promise<AuthResponse>
```

**Why TypeScript?**
- Catch errors at compile time
- IDE autocomplete
- Self-documenting code

### `src/services/api.ts`

```typescript
// Centralized API client
const api = axios.create({
  baseURL: 'http://localhost:8080'
});

// Interceptors here
api.interceptors.request.use(...)
api.interceptors.response.use(...)

// Export functions
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data)
}
```

**Why centralize?**
- Single place to modify headers
- Consistent error handling
- Easy to test

### `src/contexts/AuthContext.tsx`

```typescript
// Global auth state
export const AuthContext = createContext<AuthContextType>();

export const AuthProvider: React.FC = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  
  const login = async (email, password) => {
    const response = await authAPI.login({email, password});
    setToken(response.data.token);
    setUser(response.data);
    localStorage.setItem('authToken', response.data.token);
  };
  
  return (
    <AuthContext.Provider value={{user, token, login, ...}}>
      {children}
    </AuthContext.Provider>
  );
};
```

**Why Context?**
- Avoid prop drilling (passing auth to every component)
- Access from anywhere: `const {user} = useAuth()`
- Share state across components

### `src/components/ProtectedRoute.tsx`

```typescript
export const ProtectedRoute: React.FC = ({children, requiredRole}) => {
  const {isAuthenticated, user} = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/unauthorized" />;
  }
  
  return <>{children}</>;
};
```

**What it does:**
1. Check if authenticated
2. Check role if required
3. Render or redirect

## 📱 UI Components

### Login Form

```
┌─────────────────────────────────┐
│          Login                  │
├─────────────────────────────────┤
│ Email: [________________]        │
│ Password: [________________]     │
│                                 │
│    [Login Button]               │
│                                 │
│ Don't have account? Register    │
└─────────────────────────────────┘
```

### Dashboard

```
┌─────────────────────────────────┐
│ Profile Information             │
├─────────────────────────────────┤
│ Name: John Doe                  │
│ Email: john@example.com         │
│ Role: ROLE_USER                 │
│ Member Since: 2024-01-15        │
└─────────────────────────────────┘

(FOR ADMINS)
┌─────────────────────────────────┐
│ Admin Panel                      │
│ > Go to User Management          │
└─────────────────────────────────┘
```

### Admin Users Table

```
┌─────────────────────────────────────────────────┐
│ Users Management                                │
├─────────────────────────────────────────────────┤
│ ID │ Name │ Email │ Role │ Actions             │
├─────────────────────────────────────────────────┤
│ 1  │ John │ john@example.com │ ROLE_USER │ Delete │
│ 2  │ Admin│ admin@example.com│ ROLE_ADMIN│ -      │
└─────────────────────────────────────────────────┘
```

## ⚙️ Configuration

### Environment Variables

```bash
# .env
VITE_API_URL=http://localhost:8080
```

### vite.config.ts

```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  }
});
```

## 🚀 Build & Deploy

### Development

```bash
npm run dev
# Runs on http://localhost:5173
```

### Production Build

```bash
npm run build
# Creates dist/ folder with optimized files
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm run build
# Drag dist/ folder to Netlify
```

### Docker Deployment

```dockerfile
# Stage 1: Build
FROM node:18 AS build
WORKDIR /app
COPY . .
RUN npm install && npm run build

# Stage 2: Serve
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## ⚠️ Common Issues & Solutions

### Problem: CORS error

```
Access to XMLHttpRequest blocked by CORS policy

Solution:
1. Ensure backend has CORS configured
2. Check allowed origins in SecurityConfig
3. Verify frontend URL is whitelisted
```

### Problem: Token not being sent

```
API returns 401 even though logged in

Solution:
1. Check localStorage has token: localStorage.getItem('authToken')
2. Check interceptor is actually running
3. Verify Authorization header format: "Bearer <token>"
```

### Problem: Can access /admin without being admin

```
Frontend shows page but backend returns 403

Solution:
1. You can see UI (frontend routing works)
2. Backend correctly denies (good!)
3. Add error handling to show 403 message
```

## 📚 Project Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.18.0",
    "axios": "^1.6.2",
    "react-query": "^3.39.3",
    "react-hook-form": "^7.48.0"
  },
  "devDependencies": {
    "typescript": "^5.2.2",
    "vite": "^5.0.2",
    "@vitejs/plugin-react": "^4.2.0",
    "tailwindcss": "^3.3.6"
  }
}
```

## 🎓 Best Practices

| Do ✓ | Don't ✗ |
|------|--------|
| Store token in localStorage | Store in memory (lost on refresh) |
| Use interceptors for headers | Manually add token each request |
| Validate on both frontend and backend | Only frontend validation |
| Use TypeScript for API types | Use `any` type |
| Redirect on 401 | Silently fail |
| Use context for global state | Prop drilling |
| Validate password on signup | Accept any password |

## 📖 Learning Resources

- [React Router Docs](https://reactrouter.com/)
- [Axios Interceptors](https://axios-http.com/docs/interceptors)
- [Context API](https://react.dev/reference/react/useContext)
- [TypeScript React](https://www.typescriptlang.org/docs/handbook/2/jsx.html)

---

**Happy coding! 🚀**
