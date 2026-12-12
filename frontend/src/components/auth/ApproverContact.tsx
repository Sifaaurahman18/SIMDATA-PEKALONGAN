import { Clock, Mail, Phone, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

interface Contact {
  name: string;
  email: string;
  phone: string;
  hours: string;
}

/** Kontak penanggung jawab persetujuan akun, diambil dari backend (diatur lewat .env). */
export function ApproverContact() {
  const [contact, setContact] = useState<Contact | null>(null);

  useEffect(() => {
    let active = true;
    api
      .get<Contact>("/auth/contact")
      .then(({ data }) => active && setContact(data))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  if (!contact) return null;
  const phoneDigits = contact.phone.replace(/[^\d+]/g, "");

  return (
    <section
      aria-label="Kontak penanggung jawab"
      className="rounded-lg border border-border bg-surface p-4"
    >
      <h3 className="text-sm font-semibold text-fg">
        Perlu dipercepat? Hubungi penanggung jawab
      </h3>
      <ul className="mt-3 flex flex-col gap-2 text-sm text-fg-secondary">
        <li className="flex items-center gap-2">
          <UserRound aria-hidden className="size-4 shrink-0 text-primary-600" />
          {contact.name}
        </li>
        {contact.email && (
          <li className="flex items-center gap-2">
            <Mail aria-hidden className="size-4 shrink-0 text-primary-600" />
            <a
              href={`mailto:${contact.email}`}
              className="underline-offset-2 hover:underline"
            >
              {contact.email}
            </a>
          </li>
        )}
        {contact.phone && (
          <li className="flex items-center gap-2">
            <Phone aria-hidden className="size-4 shrink-0 text-primary-600" />
            <a
              href={`tel:${phoneDigits}`}
              className="underline-offset-2 hover:underline"
            >
              {contact.phone}
            </a>
          </li>
        )}
        {contact.hours && (
          <li className="flex items-center gap-2">
            <Clock aria-hidden className="size-4 shrink-0 text-primary-600" />
            {contact.hours}
          </li>
        )}
      </ul>
    </section>
  );
}
