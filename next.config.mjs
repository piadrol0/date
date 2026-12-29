/** @type {import('next').NextConfig} */
const nextConfig = {
  // The companion's endpoint needs a server, which a static export can't have. Without the key
  // there is no companion, and the site stays a static export.
  output: process.env.ANTHROPIC_API_KEY ? undefined : "export",
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
