import express from 'express';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase credentials in environment variables");
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const app = express();
app.use(express.json());

const storage = multer.memoryStorage();
const upload = multer({ storage });

app.post('/api/upload-photo', upload.single('photo'), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ success: false, message: 'No file uploaded.' });
    if (file.mimetype !== 'image/png') return res.status(400).json({ success: false, message: 'Only PNG files are allowed.' });

    const filePath = `api-uploads/${Date.now()}-${file.originalname}`;
    const { error: uploadError } = await supabase.storage.from('qr-images').upload(filePath, file.buffer, { cacheControl: '3600', upsert: false });
    if (uploadError) return res.status(500).json({ success: false, message: 'File upload failed.' });

    const { data: publicURLData } = supabase.storage.from('qr-images').getPublicUrl(filePath, { download: true });
    if (!publicURLData?.publicUrl) return res.status(500).json({ success: false, message: 'Failed to get public URL.' });

    res.status(200).json({ success: true, message: 'Photo uploaded successfully.', downloadLink: publicURLData.publicUrl });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, message: 'An unexpected error occurred.' });
  }
});

// Export app for Vercel
export default app;
