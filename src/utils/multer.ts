import { Request } from 'express';
import multer, { StorageEngine } from 'multer';
import path from 'path';

import { getCurrentDate } from './helpers';

const storageEngine: StorageEngine = multer.diskStorage({
  destination: (req: Request, file: multer.File, cb) => {
    cb(null, path.join(__dirname, '../../public/uploads/profile'));
  },
  filename: (req: Request, file: multer.File, cb) => {
    const fileName = file.originalname.replace(/ /g, '_');
    cb(null, `${getCurrentDate()}_${Date.now()}.${fileName.split('.').pop()}`);
  },
});

const upload = multer({
  storage: storageEngine,
});

export default upload;
