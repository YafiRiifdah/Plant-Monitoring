/** @type {import('next').NextConfig} */
const nextConfig = {
  // Jangan abaikan error TypeScript saat production
  typescript: {
    ignoreBuildErrors: false,
  },

  // Default Next.js Image Optimization (WAJIB untuk Vercel)
  images: {
    unoptimized: false,
  },
}

export default nextConfig
