import { getNewsletterIssues, getNewsletterPageData } from "@/lib/newsletter";
import { constructMetadata } from "@/lib/seo";
import NewsletterClient from "./NewsletterClient";

export const revalidate = 60;

export async function generateMetadata() {
  const page = await getNewsletterPageData();

  return constructMetadata({
    title: page?.title || "Newsletter",
    description: page?.heroDescription,
    image: page?.heroBgImage,
    path: "/newsletter/",
  });
}

export default async function NewsletterPage() {
  const [page, issues] = await Promise.all([getNewsletterPageData(), getNewsletterIssues()]);

  return <NewsletterClient page={page} issues={issues} />;
}
