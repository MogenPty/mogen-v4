import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function MissingPublicPage({ params }: Readonly<{ params: Promise<{ missing: string[] }> }>) {
  const { missing } = await params;
  notFound();
}
