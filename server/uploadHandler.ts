import multer from 'multer';
import { Storage } from '@google-cloud/storage';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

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

// Object storage client
const objectStorageClient = new Storage({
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

export const uploadProfilePhoto = upload.single('file');

export async function handleProfilePhotoUpload(req: Request, res: Response) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const bucketName = process.env.DEFAULT_OBJECT_STORAGE_BUCKET_ID;
    if (!bucketName) {
      return res.status(500).json({ error: 'Object storage not configured' });
    }

    const photoId = randomUUID();
    const fileName = `profile-photos/${photoId}.${req.file.mimetype.split('/')[1]}`;
    
    const bucket = objectStorageClient.bucket(bucketName);
    const file = bucket.file(`.private/${fileName}`);
    
    // Upload the file directly
    const stream = file.createWriteStream({
      metadata: {
        contentType: req.file.mimetype,
      },
    });

    return new Promise((resolve, reject) => {
      stream.on('error', (error) => {
        console.error('Upload error:', error);
        reject(error);
      });

      stream.on('finish', () => {
        const photoUrl = `/objects/profile-photos/${photoId}.${req.file!.mimetype.split('/')[1]}`;
        res.json({ 
          success: true, 
          photoUrl,
          message: 'Profile photo uploaded successfully'
        });
        resolve(void 0);
      });

      stream.end(req.file!.buffer);
    });

  } catch (error) {
    console.error('Profile photo upload error:', error);
    res.status(500).json({ 
      error: 'Failed to upload profile photo',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}