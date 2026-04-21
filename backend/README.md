# StreamSphere Backend API

Fastify-based backend server for StreamSphere video platform with MongoDB, JWT authentication, and video upload capabilities.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env` file (already created):
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/streamsphere
JWT_SECRET=streamsphere-secret-key-change-in-production-2026
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=104857600
```

4. Start MongoDB (if running locally):
```bash
# Windows (if MongoDB is installed)
net start MongoDB

# macOS
brew services start mongodb-community
```

5. Start the server:
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### Health Check
```
GET /api/health
```

**Response:**
```json
{
  "status": "ok",
  "message": "StreamSphere API is running"
}
```

---

### Authentication

#### Register User
```
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65f1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### Login
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65f1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

#### Get Current User
```
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "user": {
    "id": "65f1234567890abcdef12345",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "createdAt": "2026-04-20T10:00:00.000Z"
  }
}
```

---

### Videos

#### Get All Videos (Public Feed)
```
GET /api/videos
```

**Query Parameters:**
- `page` (default: 1) - Page number
- `limit` (default: 20) - Videos per page
- `category` (optional) - Filter by category

**Response (200):**
```json
{
  "videos": [
    {
      "_id": "65f1234567890abcdef12345",
      "title": "Product Launch Video",
      "description": "Our latest product demonstration",
      "videoUrl": "/uploads/videos/1713600000000-video.mp4",
      "category": "Product demo",
      "visibility": "public",
      "uploadedBy": {
        "_id": "65f1234567890abcdef12345",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "fileSize": 52428800,
      "mimeType": "video/mp4",
      "createdAt": "2026-04-20T10:00:00.000Z"
    }
  ],
  "totalPages": 5,
  "currentPage": 1,
  "total": 100
}
```

#### Get Single Video
```
GET /api/videos/:id
```

**Response (200):**
```json
{
  "video": {
    "_id": "65f1234567890abcdef12345",
    "title": "Product Launch Video",
    "description": "Our latest product demonstration",
    "videoUrl": "/uploads/videos/1713600000000-video.mp4",
    "category": "Product demo",
    "visibility": "public",
    "uploadedBy": {
      "_id": "65f1234567890abcdef12345",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "fileSize": 52428800,
    "mimeType": "video/mp4",
    "createdAt": "2026-04-20T10:00:00.000Z"
  }
}
```

#### Upload Video (Protected)
```
POST /api/videos/upload
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `video` (file) - Video file (mp4, mov, webm, avi, mkv)
- `title` (string) - Video title (required)
- `description` (string) - Video description
- `category` (string) - Category (Brand film, Tutorial, Product demo, Event, Documentary, Other)
- `visibility` (string) - public, private, or unlisted (default: public)

**Response (201):**
```json
{
  "message": "Video uploaded successfully",
  "video": {
    "_id": "65f1234567890abcdef12345",
    "title": "Product Launch Video",
    "description": "Our latest product demonstration",
    "videoUrl": "/uploads/videos/1713600000000-video.mp4",
    "category": "Product demo",
    "visibility": "public",
    "uploadedBy": "65f1234567890abcdef12345",
    "fileSize": 52428800,
    "mimeType": "video/mp4",
    "createdAt": "2026-04-20T10:00:00.000Z"
  }
}
```

#### Get User's Videos (Protected)
```
GET /api/videos/user
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "videos": [
    {
      "_id": "65f1234567890abcdef12345",
      "title": "My Video",
      "description": "Video description",
      "videoUrl": "/uploads/videos/1713600000000-video.mp4",
      "category": "Tutorial",
      "visibility": "public",
      "fileSize": 52428800,
      "mimeType": "video/mp4",
      "createdAt": "2026-04-20T10:00:00.000Z"
    }
  ]
}
```

#### Delete Video (Protected)
```
DELETE /api/videos/:id
```

**Headers:**
```
Authorization: Bearer <token>
```

**Note:** Only video owner or admin can delete

**Response (200):**
```json
{
  "message": "Video deleted successfully"
}
```

---

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication.

### How to Authenticate

1. Register or login to receive a token
2. Include the token in the `Authorization` header:
   ```
   Authorization: Bearer <your-token-here>
   ```

### Token Expiration

Tokens expire after 7 days (configurable in `.env`). When a token expires, you'll receive a 401 error and need to login again.

---

## 👥 Role System

The API supports two user roles:

- **user** (default) - Can upload, view, and delete their own videos
- **admin** - Can delete any video and has elevated permissions

### Protected Routes

Routes that require authentication:
- `POST /api/videos/upload`
- `GET /api/videos/user`
- `DELETE /api/videos/:id`
- `GET /api/auth/me`

### Admin-Only Routes

- `DELETE /api/videos/admin/:id` - Delete any video

---

## 📁 File Upload

### Supported Video Formats
- MP4
- MOV
- WEBM
- AVI
- MKV

### File Size Limit
Default: 100MB (configurable in `.env`)

### Storage Location
Videos are stored in: `backend/uploads/videos/`

### Accessing Uploaded Videos
Videos are served statically at: `http://localhost:3000/uploads/videos/<filename>`

---

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique, lowercase),
  password: String (required, hashed with bcrypt),
  role: String (enum: ['user', 'admin'], default: 'user'),
  createdAt: Date
}
```

### Video Model
```javascript
{
  title: String (required),
  description: String,
  videoUrl: String (required),
  category: String (enum: ['Brand film', 'Tutorial', 'Product demo', 'Event', 'Documentary', 'Other']),
  visibility: String (enum: ['public', 'private', 'unlisted'], default: 'public'),
  uploadedBy: ObjectId (ref: 'User', required),
  fileSize: Number (required),
  mimeType: String (required),
  createdAt: Date
}
```

---

## 🧪 Testing with cURL

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

### Get All Videos
```bash
curl http://localhost:3000/api/videos
```

### Upload Video
```bash
curl -X POST http://localhost:3000/api/videos/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "video=@test.mp4" \
  -F "title=Test Video" \
  -F "description=Test Description" \
  -F "category=Tutorial" \
  -F "visibility=public"
```

---

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   └── app.js               # Fastify configuration
│   ├── models/
│   │   ├── User.js              # User schema
│   │   └── Video.js             # Video schema
│   ├── controllers/
│   │   ├── authController.js    # Auth logic
│   │   └── videoController.js   # Video logic
│   ├── routes/
│   │   ├── auth.js              # Auth routes
│   │   └── videos.js            # Video routes
│   ├── middleware/
│   │   ├── auth.js              # JWT verification
│   │   └── upload.js            # Upload configuration
│   └── server.js                # Entry point
├── uploads/
│   └── videos/                  # Stored video files
├── .env                         # Environment variables
├── package.json
└── README.md
```

---

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Role-Based Access Control**: Admin and user roles
- **File Type Validation**: Only video files allowed
- **File Size Limits**: Configurable max file size
- **CORS Protection**: Configured for specific origins
- **Input Validation**: Mongoose schema validation

---

## 🚨 Error Handling

All errors return consistent JSON responses:

```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

### Common Error Codes
- **400** - Bad Request (validation errors)
- **401** - Unauthorized (missing/invalid token)
- **403** - Forbidden (insufficient permissions)
- **404** - Not Found
- **500** - Internal Server Error

---

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/streamsphere |
| JWT_SECRET | Secret key for JWT signing | (required) |
| JWT_EXPIRES_IN | Token expiration time | 7d |
| MAX_FILE_SIZE | Max upload size in bytes | 104857600 (100MB) |

---

## 🎯 Frontend Integration

The frontend uses `frontend-api.js` to communicate with the backend:

```javascript
// Initialize API
const api = new StreamSphereAPI();

// Register
await api.register({ name, email, password });

// Login
await api.login({ email, password });

// Upload video
const formData = new FormData();
formData.append('video', file);
formData.append('title', title);
await api.uploadVideo(formData);

// Get videos
const videos = await api.getAllVideos();

// Logout
api.logout();
```

---

## 🔮 Future Enhancements

- Video streaming with range requests
- Video transcoding with FFmpeg
- Cloud storage integration (AWS S3, Cloudinary)
- Video thumbnail generation
- Comments and likes system
- Advanced search and filtering
- Rate limiting
- Input validation with Joi/Zod
- Unit and integration tests
- Production deployment configuration

---

## 📄 License

Built as a full-stack video platform demo.
