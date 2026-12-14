
import { diskStorage } from 'multer';
import { mkdirSync } from 'fs';
import { join, extname } from 'path';
import { randomUUID } from 'crypto';

const uploadDirectory = join(process.cwd(), 'uploads');

mkdirSync(uploadDirectory, { recursive: true });

export const vehicleUploadOptions = {
  storage: diskStorage({
    destination: uploadDirectory,

    filename: (req, file, callback) => {
      const extension = extname(file.originalname).toLowerCase();

      callback(null, `${randomUUID()}${extension}`);
    },
  }),

  fileFilter: (
    req: any,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new Error('Only JPEG, PNG and WEBP images are allowed'),
        false,
      );
    }

    callback(null, true);
  },

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
  },
};


