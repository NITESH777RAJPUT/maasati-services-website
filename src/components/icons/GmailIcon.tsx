interface GmailIconProps {
  className?: string;
}

/**
 * Official Gmail "M" brand icon.
 */
export function GmailIcon({ className = "h-4 w-4" }: GmailIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M2 6.5V18a2 2 0 0 0 2 2h2.2V11.4L12 15.8l5.8-4.4V20H20a2 2 0 0 0 2-2V6.5c0-1.6-1.83-2.52-3.1-1.56L12 10.1 5.1 4.94C3.83 3.98 2 4.9 2 6.5Z"
        fill="#EA4335"
      />
      <path
        d="M2 6.5V18a2 2 0 0 0 2 2h2.2v-8.6L2 8.2V6.5Z"
        fill="#4285F4"
      />
      <path
        d="M22 6.5V18a2 2 0 0 1-2 2h-2.2v-8.6L22 8.2V6.5Z"
        fill="#34A853"
      />
      <path
        d="M17.8 11.4V6.5L12 10.8 6.2 6.5v4.9L12 15.8l5.8-4.4Z"
        fill="#FBBC04"
        fillOpacity="0.15"
      />
    </svg>
  );
}
