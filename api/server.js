// server.js
import express from 'express';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

// Initialize Supabase client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Supabase URL or Anon Key is missing. Check your .env file.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const app = express();
const port = 3000;

// Set up Multer for file uploads
const storage = multer.memoryStorage(); // Use memory storage for direct buffer access
const upload = multer({ storage: storage });

app.post('/api/upload-photo', upload.single('photo'), async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    if (file.mimetype !== 'image/png') {
      return res.status(400).json({ success: false, message: 'Only PNG files are allowed.' });
    }

    const filePath = `api-uploads/${Date.now()}-${file.originalname}`;

    // Upload file to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('qr-images')
      .upload(filePath, file.buffer, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return res.status(500).json({ success: false, message: 'File upload failed.' });
    }

    // Get the public URL with the download parameter
    const { data: publicURLData } = supabase.storage
      .from('qr-images')
      .getPublicUrl(filePath, {
        download: true,
      });

    if (!publicURLData || !publicURLData.publicUrl) {
      return res.status(500).json({ success: false, message: 'Failed to get public URL.' });
    }

    res.status(200).json({
      success: true,
      message: 'Photo uploaded successfully.',
      downloadLink: publicURLData.publicUrl,
    });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, message: 'An unexpected error occurred.' });
  }
});

app.listen(port, () => {
  console.log(`API server listening at http://localhost:${port}`);
});