import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Above the backend's MAX_FILE_SIZE_MB (10, see
      // beldiai-backend/src/constants/env.py): files here are passed as
      // Server Action arguments, not a plain multipart POST, so the request
      // Next.js measures against this limit carries its own action-payload
      // framing on top of the file bytes. 11mb wasn't enough headroom for
      // that framing on a file near the backend's cap; 15mb is.
      bodySizeLimit: "15mb",
    },
  },
};

export default nextConfig;
