
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    const missing = [
      !cloudName && "CLOUDINARY_CLOUD_NAME",
      !apiKey && "CLOUDINARY_API_KEY",
      !apiSecret && "CLOUDINARY_API_SECRET",
    ].filter(Boolean);

    throw new Error(
      `Missing Cloudinary configuration: ${missing.join(", ")}`
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

// Upload member profile photo
export const uploadProfileImage = (buffer, userId) => {
  return new Promise((resolve, reject) => {
    try {
      const client = configureCloudinary();

      const stream = client.uploader.upload_stream(
        {
          folder: `lastlink/profiles/${userId}`,
          resource_type: "image",
          format: "webp",
          overwrite: false,
        },
        (error, result) => {
          if (error) {
            return reject(error);
          }

          if (!result?.secure_url || !result?.public_id) {
            return reject(
              new Error("Cloudinary returned invalid upload data.")
            );
          }

          resolve(result);
        }
      );

      stream.on("error", reject);
      stream.end(buffer);
    } catch (error) {
      reject(error);
    }
  });
};

// Delete member photo from Cloudinary
export const deleteProfileImage = async (publicId) => {
  const client = configureCloudinary();

  return client.uploader.destroy(publicId, {
    resource_type: "image",
    invalidate: true,
  });
};

export default cloudinary;
