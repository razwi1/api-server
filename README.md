2️⃣ Task 3 – API Documentation

You can create a simple README.md or Markdown file in your GitHub repo:

# Task 3 – Upload Photo API

## Endpoint

POST https://api-server-theta-ivory.vercel.app/api/upload-photo


## Request

- Method: `POST`  
- Content-Type: `multipart/form-data`  
- Body: Form Data
  - Key: `photo`
  - Type: `File` (PNG only)

### Example using `curl`:

```bash
curl -X POST https://api-server-theta-ivory.vercel.app/api/upload-photo \
  -F "photo=@/path/to/file.png"
```
Response

Success (200):

{
  "success": true,
  "message": "Photo uploaded successfully.",
  "downloadLink": "https://<supabase-bucket>/api-uploads/filename.png"
}

Error responses:

400 – No file uploaded

400 – Only PNG files allowed

500 – File upload failed or server error

Notes

Ensure the file is a PNG format.

The downloadLink provides a direct link to the uploaded image.

The API is live and can be tested via Postman or curl.


---



