import { Mail, Phone, Share2, UserRound } from "lucide-react";
import { SocialIcon } from "@/components/card/social-icon";

export type CardSocial = {
  id?: string;
  platform: string;
  label?: string | null;
  url: string;
  icon?: string | null;
};

export type DigitalCardUser = {
  name: string;
  position?: string | null;
  companyName?: string | null;
  email: string;
  phone?: string | null;
  website?: string | null;
  imageUrl?: string | null;
  companyLogoUrl?: string | null;
  socials: CardSocial[];
};

type DigitalCardProps = {
  user: DigitalCardUser;
  publicUrl?: string;
};

export function DigitalCard({ user, publicUrl }: DigitalCardProps) {
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <article className="mx-auto w-full max-w-sm overflow-hidden rounded-lg border border-[rgba(20,33,61,0.12)] bg-white shadow-soft">
      <div className="bg-ink px-6 pb-8 pt-5 text-white">
        <div className="flex min-h-12 items-center justify-center">
          {user.companyLogoUrl ? (
            <img
              alt={`${user.companyName || "Company"} logo`}
              className="max-h-12 object-contain"
              src={user.companyLogoUrl}
            />
          ) : (
            <div className="text-center text-sm font-black uppercase tracking-wide">
              {user.companyName || "Company"}
            </div>
          )}
        </div>
      </div>

      <div className="-mt-10 px-6 pb-6 text-center">
        <div className="mx-auto flex size-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-paper text-3xl font-black text-ink shadow-soft">
          {user.imageUrl ? (
            <img alt={user.name} className="size-full object-cover" src={user.imageUrl} />
          ) : initials ? (
            initials
          ) : (
            <UserRound aria-hidden size={42} />
          )}
        </div>

        <h2 className="mt-4 text-2xl font-black text-ink">{user.name}</h2>
        <p className="mt-1 text-sm font-semibold text-slate-600">
          {user.position || "Team member"}
        </p>
        {user.companyName ? (
          <p className="mt-1 text-sm font-bold text-mint">{user.companyName}</p>
        ) : null}

        <div className="mt-5 grid grid-cols-2 gap-2">
          <a className="btn btn-primary" href={`mailto:${user.email}`}>
            <Mail aria-hidden size={17} />
            Email
          </a>
          {user.phone ? (
            <a className="btn btn-secondary" href={`tel:${user.phone}`}>
              <Phone aria-hidden size={17} />
              Call
            </a>
          ) : (
            <a className="btn btn-secondary" href={publicUrl || "#"}>
              <Share2 aria-hidden size={17} />
              Share
            </a>
          )}
        </div>

        {user.website ? (
          <a
            className="mt-3 block truncate text-sm font-bold text-ink underline decoration-mint decoration-2 underline-offset-4"
            href={user.website}
            rel="noreferrer"
            target="_blank"
          >
            {user.website.replace(/^https?:\/\//, "")}
          </a>
        ) : null}

        {user.socials.length ? (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {user.socials.map((social) => (
              <a
                aria-label={social.label || social.platform}
                className="flex size-10 items-center justify-center rounded-lg border border-[rgba(20,33,61,0.12)] bg-paper text-ink transition hover:border-mint hover:text-mint"
                href={social.url}
                key={`${social.platform}-${social.url}`}
                rel="noreferrer"
                target="_blank"
                title={social.label || social.platform}
              >
                <SocialIcon platform={social.icon || social.platform} />
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
