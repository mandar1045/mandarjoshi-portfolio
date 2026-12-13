import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const size = ogSize;
export const contentType = ogContentType;
export const alt = "twilio: Twilio's REST API for Elixir";

export default function Image() {
  return ogImage({ eyebrow: "Open source Elixir library", title: alt, footer: "Mandar Joshi · mandarjoshi.me/twilio" });
}
