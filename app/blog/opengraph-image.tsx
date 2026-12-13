import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Mandar Joshi's blog";

export default function Image() {
  return ogImage({ eyebrow: "Blog", title: "Notes on Elixir, Phoenix, load testing and open source", footer: "Mandar Joshi · mandarjoshi.me/blog" });
}
