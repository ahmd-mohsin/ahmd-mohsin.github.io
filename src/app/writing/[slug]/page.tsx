import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPost, blogPosts } from "@/lib/writing";
import { Prose } from "@/components/writing/Prose";
import { PostFrame } from "@/components/writing/PostFrame";
import { customBodies } from "@/components/writing/registry";

// Static export: prerender one page per blog essay (papers live under /papers).
export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPost(params.slug);
  if (!post) return { title: "Writing — Muhammad Ahmed Mohsin" };
  const url = `/writing/${post.slug}/`;
  const images = post.ogImage
    ? [{ url: post.ogImage, width: 1200, height: 630, alt: post.title }]
    : undefined;
  return {
    title: `${post.title} — Muhammad Ahmed Mohsin`,
    description: post.description,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.description,
      url,
      siteName: "Muhammad Ahmed Mohsin",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: post.ogImage ? [post.ogImage] : undefined,
      creator: "@ahmedmohsin7338",
    },
  };
}

export default function WritingPost({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const Body = customBodies[post.slug];

  return (
    <PostFrame post={post}>
      {Body ? <Body /> : post.content ? <Prose content={post.content} /> : null}
    </PostFrame>
  );
}
