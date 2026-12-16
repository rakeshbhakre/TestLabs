import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(process.cwd(), "uploads");

fs.mkdirSync(uploadDir, { recursive: true });

const maxFileSize = Number(process.env.MAX_FILE_SIZE || 50 * 1024 * 1024); // 50MB default

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 100);
    cb(null, `${name}_${Date.now()}${ext}`);
  },
});

const ALLOWED_EXTENSIONS = [".glb", ".gltf"];

function fileFilter(req, file, cb) {
  const allowedMimeTypes = [
    "model/gltf-binary",
    "model/gltf+json",
    "application/octet-stream",
    "text/plain",
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    const error = new Error("Invalid file type. Only .glb and .gltf files are allowed.");
    error.statusCode = 400;
    return cb(error);
  }

  // Some browsers/tools report GLB as octet-stream, so allow it alongside
  // the official glTF mime types.
  if (allowedMimeTypes.includes(file.mimetype)) return cb(null, true);
  const error = new Error("Invalid file type. Upload GLB/GLTF only.");
  error.statusCode = 400;
  return cb(error);
}

export const uploadModelFile = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxFileSize },
});

export { uploadDir };
