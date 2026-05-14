/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // Allow large base64 images in API
  api: { bodyParser: { sizeLimit: '8mb' } },
};

export default nextConfig;
