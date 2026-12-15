import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext).replace(/\s+/g, "_");
    cb(null, `${name}_${Date.now()}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  const allowed = [
    "model/gltf-binary",
    "model/gltf+json",
    "application/octet-stream",
    "text/plain",
  ];
  // In hackathon, some GLB comes as octet-stream, so allow it.
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error("Invalid file type. Upload GLB/GLTF only."));
}

export const uploadModelFile = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});
