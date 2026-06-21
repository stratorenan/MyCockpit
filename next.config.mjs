/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ""

const nextConfig = {
  // Produce a fully static site in `out/` for GitHub Pages.
  output: "export",
  // GitHub Pages serves project sites from a subpath (e.g. /MyMSDashboard).
  basePath,
  assetPrefix: basePath || undefined,
  // The static export target has no Next.js image optimization server.
  images: { unoptimized: true },
  // Emit folder-style routes (e.g. /summary/index.html) for static hosting.
  trailingSlash: true,
}

export default nextConfig
