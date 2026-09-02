import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure:     true,
})

export interface CloudinaryUploadResult {
  public_id:    string
  original_url: string
  thumbnail_url:string
  width:        number
  height:       number
  format:       string
  file_size:    number
}

/**
 * Upload a file buffer to Cloudinary.
 * Automatically generates a thumbnail transformation URL.
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  folder = 'idiots-photography/originals',
  filename?: string
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const uploadOptions: object = {
      folder,
      public_id:      filename,
      resource_type:  'image',
      overwrite:      false,
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    }

    cloudinary.uploader
      .upload_stream(uploadOptions, (error, result) => {
        if (error || !result) return reject(error ?? new Error('Upload failed'))

        // Build thumbnail URL using Cloudinary transformations
        const thumbUrl = cloudinary.url(result.public_id, {
          transformation: [
            { width: 600, height: 800, crop: 'fill', gravity: 'auto' },
            { quality: 85, fetch_format: 'webp' },
          ],
        })

        resolve({
          public_id:    result.public_id,
          original_url: result.secure_url,
          thumbnail_url:thumbUrl,
          width:        result.width,
          height:       result.height,
          format:       result.format,
          file_size:    result.bytes,
        })
      })
      .end(buffer)
  })
}

/**
 * Delete an image from Cloudinary by public_id
 */
export async function deleteFromCloudinary(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId)
}
