import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages that rebuild hourly read content/ at runtime, so ship it with them.
  outputFileTracingIncludes: { "/*": ["./content/**/*"] },
  // Pages from earlier versions of the site, kept so old links still land.
  async redirects() {
    return [
      { source: "/about", destination: "/#about", permanent: true },
      { source: "/experience", destination: "/#experience", permanent: true },
      { source: "/projects", destination: "/#projects", permanent: true },
      { source: "/skills", destination: "/#background", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
