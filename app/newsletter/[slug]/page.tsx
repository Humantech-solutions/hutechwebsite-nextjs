import { notFound } from "next/navigation";
import { getNewsletterBySlug, getNewsletterIssues, getNewsletterPageData } from "@/lib/newsletter";
import { constructMetadata, getArticleSchema } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import NewsletterDetailClient from "./NewsletterDetailClient";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const issues = await getNewsletterIssues();
  return issues.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const issue = await getNewsletterBySlug(slug);
  if (!issue) notFound();

  return constructMetadata({
    title: issue.title,
    description: issue.summary || issue.contentHtml.slice(0, 300),
    image: issue.image,
    path: `/newsletter/${slug}/`,
    type: "article",
    publishedTime: issue.isoDate,
  });
}

export default async function NewsletterDetailPage({ params }: Props) {
  const { slug } = await params;
  const [issue, allIssues, newsletterPage] = await Promise.all([
    getNewsletterBySlug(slug),
    getNewsletterIssues(),
    getNewsletterPageData(),
  ]);
  if (!issue) notFound();

  const latest = allIssues.filter((item) => item.slug !== issue.slug).slice(0, 5);

  const schema = getArticleSchema({
    title: issue.title,
    description: issue.summary || "",
    image: issue.image || siteConfig.ogImage,
    datePublished: issue.isoDate,
    authorName: issue.author || "Hutech Team",
    url: `/newsletter/${slug}/`,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <NewsletterDetailClient
        issue={issue}
        latest={latest}
        subscribeText={newsletterPage?.subscribeText}
        subscribePoints={newsletterPage?.subscribePoints}
      />
    </>
  );
}
