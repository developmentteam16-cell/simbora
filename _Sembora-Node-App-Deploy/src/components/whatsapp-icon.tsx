import type { SVGProps } from "react";

/** WhatsApp's phone-in-chat mark, rendered locally so it stays sharp on every screen. */
export function WhatsAppIcon({
  size = 24,
  ...props
}: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <path d="M16 2.8A13.1 13.1 0 0 0 4.7 22.5L2.8 29.3l7-1.8A13.2 13.2 0 1 0 16 2.8Zm0 2.3a10.9 10.9 0 1 1-5.5 20.3l-.4-.2-4.1 1.1 1.1-4-.3-.5A10.9 10.9 0 0 1 16 5.1Z" />
      <path d="M11.7 9.4c-.3-.6-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.4.4-1.3 1.3-1.3 3.1s1.3 3.5 1.5 3.7c.2.3 2.6 4.2 6.4 5.7 3.2 1.3 3.8 1 4.5.9.7-.1 2.3-.9 2.6-1.8.3-.9.3-1.6.2-1.8-.1-.2-.4-.3-.8-.5l-2.7-1.3c-.4-.1-.6-.2-.9.2l-1.2 1.5c-.2.2-.4.3-.8.1-.4-.2-1.6-.6-3-1.9-1.1-1-1.9-2.2-2.1-2.6-.2-.4 0-.6.2-.8l.6-.7.4-.6c.1-.3.1-.5 0-.7l-1-2.4Z" />
    </svg>
  );
}
