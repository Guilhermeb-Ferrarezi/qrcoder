import { notFound, redirect } from "next/navigation";
import { getQrDestinationBySlug } from "@/lib/qr-items";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ShortRoutePage({ params }: PageProps) {
  const { slug } = await params;
  const destination = await getQrDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  if (destination.kind === "link" && destination.target_url) {
    redirect(destination.target_url);
  }

  if (destination.image_key) {
    redirect(`/api/media/${encodeURIComponent(destination.image_key)}`);
  }

  notFound();
}
