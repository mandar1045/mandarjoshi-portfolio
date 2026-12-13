import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "Infusion: Elixir SDKs, generated from any OpenAPI spec";

export default function Image() {
  return ogImage({ eyebrow: "Open source Elixir library", title: alt, footer: "Mandar Joshi · mandarjoshi.me/infusion" });
}
