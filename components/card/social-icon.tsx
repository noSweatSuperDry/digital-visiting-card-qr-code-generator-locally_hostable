import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Twitter
} from "lucide-react";

type SocialIconProps = {
  platform?: string | null;
  size?: number;
};

export function SocialIcon({ platform, size = 19 }: SocialIconProps) {
  const normalized = platform?.toLowerCase() || "";

  if (normalized.includes("linkedin")) return <Linkedin aria-hidden size={size} />;
  if (normalized.includes("facebook")) return <Facebook aria-hidden size={size} />;
  if (normalized.includes("instagram")) return <Instagram aria-hidden size={size} />;
  if (normalized === "x" || normalized.includes("twitter")) {
    return <Twitter aria-hidden size={size} />;
  }
  if (normalized.includes("whatsapp")) return <MessageCircle aria-hidden size={size} />;
  if (normalized.includes("telegram")) return <Send aria-hidden size={size} />;
  if (normalized.includes("github")) return <Github aria-hidden size={size} />;
  if (normalized.includes("phone")) return <Phone aria-hidden size={size} />;
  if (normalized.includes("email") || normalized.includes("mail")) {
    return <Mail aria-hidden size={size} />;
  }

  return <Globe aria-hidden size={size} />;
}
