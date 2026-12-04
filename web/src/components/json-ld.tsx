// Facts about the church and its events, in the form search engines read.
export function JsonLd({ data }: { data: object }) {
  // "<" is escaped so text from WordPress cannot close the script tag.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
