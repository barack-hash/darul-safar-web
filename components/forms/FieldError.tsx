import { CircleAlert } from 'lucide-react';

/** What is wrong with one field, right under it. In its own file, so the tools page does not load all form fields for it. */
export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null;
  return (
    <p id={id} className="mt-1.5 flex items-start gap-1.5 text-[15px] font-medium leading-snug text-red">
      <CircleAlert className="mt-0.5 h-[18px] w-[18px] shrink-0" aria-hidden />
      {children}
    </p>
  );
}
