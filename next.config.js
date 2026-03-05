/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    // Disable TypeScript type checking during builds
    ignoreBuildErrors: true,
  },
  // Acknowledge Turbopack usage (empty config allows webpack fallback)
  turbopack: {},
  webpack: (config, { isServer }) => {
    // Fix for pdfjs-dist in browser - ignore Node.js-only modules
    if (!isServer) {
      config.resolve.alias.canvas = false
      config.resolve.alias.encoding = false
    }
    return config
  }
}

module.exports = nextConfig
