import type { ReactNode } from "react";

/** Empty and error states: what happened and what the customer can do. */
export function Notice({
  title,
  text,
  tone = "neutral",
  role,
  children,
}: {
  title: string;
  text?: string;
  tone?: "neutral" | "error";
  role?: "alert";
  children: ReactNode;
}) {
  const isError = tone === "error";
  return (
    <div role={role} className="grid justify-items-start gap-3 py-4 sm:py-10">
      <h2
        className={`font-display text-title flex max-w-[22ch] gap-3 font-extrabold ${
          isError ? "text-error" : "text-primary"
        }`}
      >
        {isError && <AlertIcon />}
        {title}
      </h2>
      {text && <p className="text-text-muted max-w-[48ch]">{text}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

/** ui-spec: messages always carry their color, an icon and text. */
function AlertIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="mt-[0.1em] size-[0.8em] flex-none fill-none stroke-current stroke-2"
    >
      <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />
    </svg>
  );
}
