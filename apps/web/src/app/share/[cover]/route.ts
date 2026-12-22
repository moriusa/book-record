import { notFound } from "next/navigation";
import { covers } from "@/components/share/SectionCovers";
import { frontispiece } from "@/components/share/Cover";

// A finite set of public illustrations. No user input is drawn into a cover.
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return [...covers.keys()].map((cover) => ({ cover }));
}
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ cover: string }> },
) {
  const cover = covers.get((await params).cover);
  if (!cover) notFound();
  return frontispiece(cover);
}
