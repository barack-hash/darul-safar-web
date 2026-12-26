import { officeJsonLd } from '@/lib/office';

/** Tells search engines where the office is, its phone number and its opening times. Shows nothing on the page. */
export default function OfficeJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(officeJsonLd).replace(/</g, '\\u003c') }}
    />
  );
}
