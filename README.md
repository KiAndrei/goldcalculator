# Gold Calculator - Authentication System

A Vue.js application with Express.js backend and local file storage for user authentication (login and registration).

## Features

- User registration with validation
- User login with JWT authentication
- Protected routes
- Password hashing with bcrypt
- **Local file storage (no database needed!)**
- Gold and Silver price calculator with multiple purity options
- Modern, responsive UI with gold theme

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn

## Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install
cd ..
```

Or use the convenience script:
```bash
npm run install-all
```

### 2. Run the Application

```bash
npm run dev
```

This will start both the backend server and frontend client.

**Or run separately:**
```bash
# Terminal 1 - Backend server
npm run server

# Terminal 2 - Frontend client
npm run client
```

### 3. Access the Application

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## Data Storage

- All user data is saved in `data/users.json`
- File is automatically created if it doesn't exist
- **No database required!**

## API Endpoints

### POST `/api/register`
Register a new user
- Body: `{ username, email, password }`
- Returns: JWT token and user data

### POST `/api/login`
Login user
- Body: `{ email, password }`
- Returns: JWT token and user data

### GET `/api/profile`
Get user profile (protected route)
- Headers: `Authorization: Bearer <token>`
- Returns: User profile data

### GET `/api/health`
Check server status
- Returns: Server health status

## Calculator Features

- **Metal Type**: Choose between Gold or Silver
- **Multiple Purities**: 
  - Gold: 24K, 23K, 22K, 21K, 20K, 18K, 16K, 14K, 12K, 10K, 9K, 8K
  - Silver: 999, 980, 958, 950, 925, 900, 875, 835, 830, 800, 750, 720
- **Formula**: grams × purity% × rate + making charge + tax = total amount
- **Results**: Shows calculations for all purities in a grid layout

## Project Structure

```
goldcalculator/
├── server-local.js          # Express backend server (local storage)
├── package.json            # Backend dependencies
├── data/                   # Local data storage
│   └── users.json         # User data file (auto-created)
├── client/                # Vue.js frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Login.vue
│   │   │   ├── Register.vue
│   │   │   ├── Dashboard.vue
│   │   │   └── Navbar.vue
│   │   ├── composables/
│   │   │   └── useTypewriter.js
│   │   ├── App.vue
│   │   ├── main.js
│   │   └── style.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

## Security Notes

- Change the `JWT_SECRET` in production
- Use strong passwords
- Consider adding rate limiting for production
- Use HTTPS in production
- Validate and sanitize all inputs

## Technologies Used

- **Frontend**: Vue 3, Vue Router, Axios, Vite
- **Backend**: Express.js, Node.js
- **Storage**: Local JSON file
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
