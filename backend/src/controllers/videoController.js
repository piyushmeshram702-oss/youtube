const { db } = require('../config/database');
const path = require('path');
const fs = require('fs');

// Upload video
async function uploadVideo(request, reply) {
  try {
    console.log('Request body:', request.body);
    console.log('Request headers:', request.headers['content-type']);

    // Check if body exists and has the file field
    if (!request.body || typeof request.body !== 'object') {
      console.log('No body in request');
      return reply.code(400).send({ error: 'No video file provided' });
    }

    // Get the video file from the body
    const videoField = request.body.video;
    
    if (!videoField || !videoField.file) {
      console.log('No video file in request.body.video');
      console.log('Available fields:', Object.keys(request.body));
      return reply.code(400).send({ error: 'No video file provided' });
    }

    // Get file details
    const data = videoField;
    const title = request.body.title?.value;
    const description = request.body.description?.value || '';
    const category = request.body.category?.value || 'Other';
    const visibility = request.body.visibility?.value || 'public';

    console.log('Upload request - Title:', title);
    console.log('Video file:', data.filename, data.mimetype);

    if (!title) {
      return reply.code(400).send({ error: 'Title is required' });
    }

    // Save file to disk using buffer
    const fileName = `${Date.now()}-${data.filename}`;
    const uploadsDir = path.join(__dirname, '../../uploads/videos');
    const filePath = path.join(uploadsDir, fileName);
    
    console.log('Saving to:', filePath);
    
    // Ensure directory exists
    if (!require('fs').existsSync(uploadsDir)) {
      require('fs').mkdirSync(uploadsDir, { recursive: true });
    }
    
    console.log('Writing file to disk...');
    console.log('Buffer size:', data._buf?.length || 'no buffer');
    
    // Write the buffer directly to file
    const fs = require('fs');
    
    if (data._buf) {
      // Use the buffer directly
      fs.writeFileSync(filePath, data._buf);
      console.log('✅ File written from buffer');
    } else {
      // Fallback: try toBuffer async method
      const buffer = await data.toBuffer();
      fs.writeFileSync(filePath, buffer);
      console.log('✅ File written from toBuffer');
    }
    
    const fileStats = fs.statSync(filePath);
    console.log('✅ File saved, size:', fileStats.size, 'bytes');

    // Get file size from buffer or bytesRead
    const fileSize = data.fileSize || data._buf?.length || data.file.bytesRead || 0;

    // Create video record in SQLite
    const stmt = db.prepare(`
      INSERT INTO videos (title, description, video_url, category, visibility, uploaded_by, file_size, mime_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      title,
      description,
      `/uploads/videos/${fileName}`,
      category,
      visibility,
      request.user.userId,
      fileSize,
      data.mimetype
    );

    console.log('✅ Video saved to database with ID:', result.lastInsertRowid);

    // Get the created video
    const video = db.prepare('SELECT * FROM videos WHERE id = ?').get(result.lastInsertRowid);

    reply.code(201).send({
      message: 'Video uploaded successfully',
      video: {
        id: video.id,
        title: video.title,
        description: video.description,
        videoUrl: video.video_url,
        category: video.category,
        visibility: video.visibility,
        uploadedBy: video.uploaded_by,
        fileSize: video.file_size,
        mimeType: video.mime_type,
        createdAt: video.created_at
      }
    });
  } catch (error) {
    console.error('❌ Upload error:', error);
    reply.code(500).send({ error: 'Upload failed', message: error.message });
  }
}

// Get all videos (homepage feed)
async function getAllVideos(request, reply) {
  try {
    const { page = 1, limit = 20, category } = request.query;
    const offset = (page - 1) * limit;
    
    let query = `
      SELECT v.*, u.name as uploader_name, u.email as uploader_email
      FROM videos v
      JOIN users u ON v.uploaded_by = u.id
      WHERE v.visibility = 'public'
    `;
    
    let countQuery = `SELECT COUNT(*) as total FROM videos WHERE visibility = 'public'`;
    const queryParams = [];

    if (category) {
      query += ` AND v.category = ?`;
      countQuery += ` AND category = ?`;
      queryParams.push(category);
    }

    query += ` ORDER BY v.created_at DESC LIMIT ? OFFSET ?`;

    const videos = db.prepare(query).all(...queryParams, parseInt(limit), parseInt(offset));
    const countResult = db.prepare(countQuery).get(...queryParams);

    const formattedVideos = videos.map(v => ({
      id: v.id,
      title: v.title,
      description: v.description,
      videoUrl: v.video_url,
      category: v.category,
      visibility: v.visibility,
      uploadedBy: {
        id: v.uploaded_by,
        name: v.uploader_name,
        email: v.uploader_email
      },
      fileSize: v.file_size,
      mimeType: v.mime_type,
      createdAt: v.created_at
    }));

    reply.send({
      videos: formattedVideos,
      totalPages: Math.ceil(countResult.total / limit),
      currentPage: parseInt(page),
      total: countResult.total
    });
  } catch (error) {
    reply.code(500).send({ error: 'Failed to fetch videos', message: error.message });
  }
}

// Get single video
async function getVideo(request, reply) {
  try {
    const video = db.prepare(`
      SELECT v.*, u.name as uploader_name, u.email as uploader_email
      FROM videos v
      JOIN users u ON v.uploaded_by = u.id
      WHERE v.id = ?
    `).get(request.params.id);

    if (!video) {
      return reply.code(404).send({ error: 'Video not found' });
    }

    // Check visibility permissions
    if (video.visibility === 'private' && 
        video.uploaded_by !== request.user?.userId) {
      return reply.code(403).send({ error: 'Access denied' });
    }

    reply.send({ 
      video: {
        id: video.id,
        title: video.title,
        description: video.description,
        videoUrl: video.video_url,
        category: video.category,
        visibility: video.visibility,
        uploadedBy: {
          id: video.uploaded_by,
          name: video.uploader_name,
          email: video.uploader_email
        },
        fileSize: video.file_size,
        mimeType: video.mime_type,
        createdAt: video.created_at
      }
    });
  } catch (error) {
    reply.code(500).send({ error: 'Failed to fetch video', message: error.message });
  }
}

// Get user's videos
async function getUserVideos(request, reply) {
  try {
    const videos = db.prepare(`
      SELECT * FROM videos 
      WHERE uploaded_by = ? 
      ORDER BY created_at DESC
    `).all(request.user.userId);

    const formattedVideos = videos.map(v => ({
      id: v.id,
      title: v.title,
      description: v.description,
      videoUrl: v.video_url,
      category: v.category,
      visibility: v.visibility,
      uploadedBy: v.uploaded_by,
      fileSize: v.file_size,
      mimeType: v.mime_type,
      createdAt: v.created_at
    }));

    reply.send({ videos: formattedVideos });
  } catch (error) {
    reply.code(500).send({ error: 'Failed to fetch user videos', message: error.message });
  }
}

// Delete video (admin or owner only)
async function deleteVideo(request, reply) {
  try {
    const videoId = parseInt(request.params.id);
    if (isNaN(videoId)) {
      return reply.code(400).send({ error: 'Invalid video ID' });
    }
    
    const video = db.prepare('SELECT * FROM videos WHERE id = ?').get(videoId);

    if (!video) {
      return reply.code(404).send({ error: 'Video not found' });
    }

    // Check permissions
    if (video.uploaded_by !== request.user.userId && 
        request.user.role !== 'admin') {
      return reply.code(403).send({ error: 'Access denied' });
    }

    // Delete file from disk
    const filePath = path.join(__dirname, '../../../', video.video_url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    db.prepare('DELETE FROM videos WHERE id = ?').run(videoId);

    reply.send({ message: 'Video deleted successfully' });
  } catch (error) {
    console.error('Delete error:', error);
    reply.code(500).send({ error: 'Delete failed', message: error.message });
  }
}

module.exports = { uploadVideo, getAllVideos, getVideo, getUserVideos, deleteVideo };
