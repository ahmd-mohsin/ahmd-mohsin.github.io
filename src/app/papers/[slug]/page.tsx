import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, paperPosts } from "@/lib/writing";
import { PostFrame } from "@/components/writing/PostFrame";
import { customBodies } from "@/components/writing/registry";

// Static export: one page per research-paper writeup.
export function generateStaticParams() {
  return paperPosts.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPost(params.slug);
  if (!post) return { title: "Papers — Muhammad Ahmed Mohsin" };
  const url = `/papers/${post.slug}/`;
  const images = post.ogImage
    ? [{ url: post.ogImage, width: 1200, height: 630, alt: post.title }]
    : undefined;
  return {
    title: `${post.title} — Muhammad Ahmed Mohsin`,
    description: post.description,
    openGraph: { type: "article", title: post.title, description: post.description, url, siteName: "Muhammad Ahmed Mohsin", images },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: post.ogImage ? [post.ogImage] : undefined,
      creator: "@ahmedmohsin7338",
    },
  };
}

export default function PaperPost({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post || post.kind !== "paper") notFound();
  const Body = customBodies[post.slug];

  return <PostFrame post={post}>{Body ? <Body /> : null}</PostFrame>;
}
