import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Stampede: load testing for Phoenix, Channels and LiveView";

export default function Image() {
  return ogImage({ eyebrow: "Open source Elixir library", title: alt, footer: "Mandar Joshi · mandarjoshi.me/stampede" });
}
