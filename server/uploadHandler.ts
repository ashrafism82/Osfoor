import multer from 'multer';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { Storage } from '@google-cloud/storage';

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads', 'profile-photos');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Only allow images
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const error = new Error('Only image files are allowed') as any;
      cb(error, false);
    }
  },
});

// Try to initialize object storage client, but handle errors gracefully
let objectStorageClient: Storage | null = null;
try {
  objectStorageClient = new Storage({
    credentials: {
      audience: "replit",
      subject_token_type: "access_token",
      token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
      type: "external_account",
      credential_source: {
        url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
        format: {
          type: "json",
          subject_token_field_name: "access_token",
        },
      },
      universe_domain: "googleapis.com",
    },
    projectId: "",
  });
} catch (error) {
  console.warn('Object storage not available, using local storage:', error);
}

export const uploadProfilePhoto = upload.single('file');

export async function handleProfilePhotoUpload(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const photoId = randomUUID();
    const fileExtension = req.file.mimetype.split('/')[1];
    const fileName = `${photoId}.${fileExtension}`;
    
    // Try object storage first if available
    if (objectStorageClient) {
      try {
        const bucketName = process.env.DEFAULT_OBJECT_STORAGE_BUCKET_ID;
        if (bucketName) {
          const bucket = objectStorageClient.bucket(bucketName);
          const file = bucket.file(`.private/profile-photos/${fileName}`);
          
          const stream = file.createWriteStream({
            metadata: {
              contentType: req.file.mimetype,
            },
          });

          return new Promise((resolve, reject) => {
            stream.on('error', (error) => {
              console.error('Object storage upload error:', error);
              // Fall back to local storage
              try {
                handleLocalUpload();
                resolve(void 0);
              } catch (localError) {
                console.error('Local storage fallback failed:', localError);
                reject(localError);
              }
            });

            stream.on('finish', () => {
              try {
                const photoUrl = `/objects/profile-photos/${fileName}`;
                res.json({ 
                  success: true, 
                  photoUrl,
                  message: 'Profile photo uploaded successfully'
                });
                resolve(void 0);
              } catch (responseError) {
                console.error('Response error:', responseError);
                reject(responseError);
              }
            });

            try {
              stream.end(req.file!.buffer);
            } catch (streamError) {
              console.error('Stream write error:', streamError);
              reject(streamError);
            }
          }).catch((promiseError) => {
            console.error('Promise handling error:', promiseError);
            // Ensure fallback to local storage
            try {
              handleLocalUpload();
            } catch (finalError) {
              console.error('Final fallback failed:', finalError);
              res.status(500).json({ error: 'Upload failed completely' });
            }
          });
        }
      } catch (error) {
        console.error('Object storage error, falling back to local:', error);
        // Continue to local upload
      }
    }
    
    // Local storage fallback
    function handleLocalUpload() {
      const filePath = path.join(uploadsDir, fileName);
      
      fs.writeFileSync(filePath, req.file!.buffer);
      
      const photoUrl = `/uploads/profile-photos/${fileName}`;
      res.json({ 
        success: true, 
        photoUrl,
        message: 'Profile photo uploaded successfully (local storage)'
      });
    }
    
    handleLocalUpload();

  } catch (error) {
    console.error('Profile photo upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload profile photo',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}