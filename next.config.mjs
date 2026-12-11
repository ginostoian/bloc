/** @type {import('next').NextConfig} */
const nextConfig = {
  typedRoutes: false,
  serverExternalPackages: ["@react-pdf/renderer"],
  outputFileTracingIncludes: { "/api/audit/report": ["./assets/fonts/**"], "/api/audit/card/[token]": ["./assets/fonts/**"] },
  async redirects() {
    return [{ source: "/:locale(ro|en)/web-design-cluj", destination: "/:locale/web-design-romania", permanent: true }];
  },
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
      ]
    }];
  }
};

export default nextConfig;
