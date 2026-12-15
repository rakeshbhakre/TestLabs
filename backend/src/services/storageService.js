import path from "path";

export function saveModelFileMeta(file) {
  // file.path is absolute in multer diskStorage
  // keeping it as url for now (in real product: S3 URL)
  return {
    filename: file.filename,
    originalName: file.originalname,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    storageProvider: "local",
    url: file.path,
  };
}
