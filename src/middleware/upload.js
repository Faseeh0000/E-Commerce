import multer from "multer";
import multerS3 from "multer-s3";
import { v4 as uuid } from "uuid";
import path from "path";
import s3 from "../config/aws.js";

const upload = multer({
  storage: multerS3({
    s3,
    bucket: process.env.AWS_BUCKET_NAME,
    acl: "public-read",
    contentType: multerS3.AUTO_CONTENT_TYPE,

    key: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `products/${uuid()}${ext}`);
    },
  }),

  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

export default upload;