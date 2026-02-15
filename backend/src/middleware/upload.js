const multer = require("multer");
const { createClient } = require("@supabase/supabase-js");
const { v4: uuidv4 } = require("uuid");
const config = require("../config");
const AppError = require("../utils/AppError");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "application/pdf"];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

// Initialize Supabase client
const supabase = createClient(config.supabase.url, config.supabase.anonKey);

// Use memory storage for multer
const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError("Only JPG, PNG, and PDF files are allowed", 400), false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE } });

// Middleware to upload to Supabase after multer processes the file
const uploadToSupabase = async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    const fileExt = req.file.originalname.split(".").pop();
    const fileName = `${uuidv4()}.${fileExt}`;
    const filePath = `uploads/${fileName}`;

    const { data, error } = await supabase.storage
      .from(config.supabase.bucketName)
      .upload(filePath, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new AppError(`File upload failed: ${error.message}`, 500);
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(config.supabase.bucketName)
      .getPublicUrl(filePath);

    // Attach the public URL to req.file for use in controllers
    req.file.supabaseUrl = publicUrlData.publicUrl;
    req.file.filename = fileName;

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { upload, uploadToSupabase, supabase };
