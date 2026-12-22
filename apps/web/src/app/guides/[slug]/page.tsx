import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/publicPageMetadata";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RiArrowLeftLine } from "react-icons/ri";
import GuideActions from "@/components/guides/GuideActions";
import GuideIcon from "@/components/guides/GuideIcon";
import GuideExample from "@/components/guides/GuideExample";
import styles from "@/components/guides/guide.module.css";
import { getGuide, guides } from "@/data/guides";

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  return publicPageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
    image: {
      url: `/share/guide-${guide.slug}`,
      alt: `${guide.title}｜つみほんの使い方`,
    },
  });
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();

  return (
    <article className={`${styles.page} ${styles.article}`}>
      <Link href="/guides" className={styles.back}>
        <RiArrowLeftLine aria-hidden="true" />
        つみほんの使い方一覧
      </Link>
      <header className={styles.front}>
        <GuideIcon icon={guide.icon} />
        <h1>
          {guide.titleParts.map((part) => (
            <span key={part}>{part}</span>
          ))}
        </h1>
        <p>{guide.lead}</p>
      </header>
      <ol aria-label="操作手順" className={styles.steps}>
        {guide.sections.map(({ heading, body, example }, index) => (
          <li key={example}>
            <div>
              <h2>
                <span aria-hidden="true">{index + 1}</span>
                {heading}
              </h2>
              <p>{body}</p>
            </div>
            <GuideExample example={example} />
          </li>
        ))}
      </ol>
      <GuideActions topic={guide.icon} />
    </article>
  );
}
