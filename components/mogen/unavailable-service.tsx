"use client";

import Link from "next/link";

export default function UnavailableService({
  serviceType,
}: Readonly<{ serviceType: string }>) {
  let serviceName: string;

  switch (serviceType) {
    case "web-development":
      serviceName = "Website Development";
      break;
    case "seo":
      serviceName = "SEO";
      break;
    case "digital-marketing":
      serviceName = "Digital Marketing";
      break;
    case "business-documentation":
      serviceName = "Business Documentation";
      break;
    default:
      serviceName = "Service";
  }

  return (
    <div className="border border-ink/15 bg-secondary p-6 sm:p-8">
      <p className="max-w-xl text-ink/75">
        {`${serviceName} package pricing is temporarily unavailable. Contact us and we’ll
        help you choose the right option.`}
      </p>
      <Link
        href={`/contact?service=${serviceName.replaceAll(" ", "%20")}`}
        className="mt-5 inline-flex bg-catalyst px-5 py-3 text-sm font-bold text-bone hover:bg-catalyst/90"
      >
        {`Ask about a ${serviceName.toLocaleLowerCase()} →`}
      </Link>
    </div>
  );
}
