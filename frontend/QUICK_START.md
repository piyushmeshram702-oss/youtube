# StreamSphere - Quick Start Guide

## 🎯 Getting Started in 5 Minutes

### Prerequisites Checklist
- [ ] Node.js installed (v16+)
- [ ] MongoDB installed and running
- [ ] Code editor (VS Code recommended)

---

## Step 1: Start MongoDB

### Windows
```bash
# If MongoDB is installed as a service:
net start MongoDB

# Or start manually:
mongod
```

### macOS
```bash
brew services start mongodb-community
```

### Linux
```bash
sudo systemctl start mongod
```

**Verify MongoDB is running:**
```bash
mongosh
# Should connect without errors
```

---

## Step 2: Start Backend Server

Open a terminal:

```bash
# Navigate to backend directory
cd backend

# Start the server in development mode
npm run dev
```

**Expected output:**
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:3000
📡 API available at http://localhost:3000/api
```

**Keep this terminal running!**

---

## Step 3: Start Frontend Server

Open a **new terminal** (keep backend running):

```bash
# Navigate to project root
cd "c:\Users\USER\clone repo\Stream_Sphere"

# Start the frontend server
python -m http.server 8000
```

**Expected output:**
```
Serving HTTP on :: port 8000 (http://[::]:8000/) ...
```

---

## Step 4: Access the Application

Open your browser and go to:
```
http://localhost:8000
```

You'll be redirected to the authentication page.

---

## Step 5: Create Your First Account

1. **Click "Register" tab**
2. **Fill in the form:**
   - Full name: Your Name
   - Email: your@email.com
   - Password: securepassword123
3. **Click "Create account"**
4. **Success!** You'll see a confirmation message

---

## Step 6: Login

1. **Enter your credentials:**
   - Email: your@email.com
   - Password: securepassword123
2. **Click "Sign in"**
3. **You're in!** Redirected to the homepage

---

## Step 7: Upload Your First Video

1. **Click "Upload" in the navigation**
2. **Drag & drop a video file** or click "Choose file"
   - Supported: MP4, MOV, WEBM, AVI, MKV
   - Max size: 100MB
3. **Fill in video details:**
   - Title: My First Video
   - Description: This is my first upload!
   - Category: Choose a category
   - Visibility: Public
4. **Click "Publish"**
5. **Watch the progress bar** fill up
6. **Success!** Video uploaded to backend

---

## Step 8: View Your Videos

1. **Click "Profile" in the navigation**
2. **See your uploaded videos** listed
3. **Click play** to watch your video
4. Videos are streamed from the backend server

---

## 🎉 You're All Set!

Your full-stack StreamSphere platform is now running with:
- ✅ Backend API server (Fastify + MongoDB)
- ✅ Frontend application (HTML/CSS/JS)
- ✅ User authentication with JWT
- ✅ Video upload and storage
- ✅ Profile management
- ✅ Video gallery

---

## 📊 Architecture Overview

```
┌─────────────────┐
│   Frontend      │  Port 8000
│  (Static Files) │
└────────┬────────┘
         │
         │ HTTP Requests
         │
┌────────▼────────┐
│   Backend       │  Port 3000
│  (Fastify API)  │
└────────┬────────┘
         │
         │ Database Queries
         │
┌────────▼────────┐
│   MongoDB       │  Port 27017
│   Database      │
└─────────────────┘
```

---

## 🔧 Common Issues & Solutions

### Issue: MongoDB Connection Error
**Solution:**
```bash
# Check if MongoDB is running
mongosh

# If not running, start it:
# Windows:
net start MongoDB

# macOS:
brew services start mongodb-community
```

### Issue: Port 3000 Already in Use
**Solution:**
1. Change `PORT` in `backend/.env`:
   ```env
   PORT=3001
   ```
2. Update `API_BASE_URL` in `frontend-api.js`:
   ```javascript
   const API_BASE_URL = 'http://localhost:3001/api';
   ```

### Issue: Videos Not Loading
**Solution:**
1. Check backend server is running
2. Check browser console for errors
3. Verify video file exists in `backend/uploads/videos/`
4. Check MongoDB is running and has data

### Issue: Upload Fails
**Solution:**
1. Check file size (max 100MB)
2. Check file format (MP4, MOV, WEBM, AVI, MKV)
3. Verify you're logged in (check localStorage for token)
4. Check backend terminal for error messages

---

## 📝 Useful Commands

### Backend Commands
```bash
# Start in development mode (auto-reload)
npm run dev

# Start in production mode
npm start

# Install dependencies
npm install
```

### MongoDB Commands
```bash
# Connect to MongoDB shell
mongosh

# Show databases
show dbs

# Use streamsphere database
use streamsphere

# Show collections
show collections

# Query users
db.users.find()

# Query videos
db.videos.find()

# Clear all videos (CAUTION!)
db.videos.deleteMany({})
```

---

## 🔐 Default Configuration

### Backend (.env)
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/streamsphere
JWT_SECRET=streamsphere-secret-key-change-in-production-2026
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=104857600 (100MB)
```

### Frontend
```
Server: http://localhost:8000
API URL: http://localhost:3000/api
```

---

## 📚 Next Steps

1. **Explore the API** - See `backend/README.md` for full documentation
2. **Customize the UI** - Edit CSS in `style.css` and inline styles
3. **Add features** - Extend controllers and routes in backend
4. **Deploy** - Configure for production deployment

---

## 🆘 Need Help?

- Check `backend/README.md` for API documentation
- Check `README.md` for project overview
- Review browser console for frontend errors
- Check backend terminal for server errors
- Review MongoDB logs for database issues

---

**Happy Streaming! 🎬**
