import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
    metadataBase: new URL("https://ahmd-mohsin.github.io"),
    title: "Muhammad Ahmed Mohsin",
    description:
        "Muhammad Ahmed Mohsin, CS PhD student at Stanford NLP. Research on post-training language models, alignment, and the security of coding agents.",
    openGraph: {
        type: "website",
        url: "/",
        siteName: "Muhammad Ahmed Mohsin",
        title: "Muhammad Ahmed Mohsin",
        description: "CS PhD student at Stanford NLP. Post-training language models to reason, adapt, and act reliably.",
        images: [{ url: "/og/home.png", width: 1200, height: 630, alt: "Pixel art of the Stanford Dish at sunset with the name Muhammad Ahmed Mohsin" }],
    },
    twitter: {
        card: "summary_large_image",
        title: "Muhammad Ahmed Mohsin",
        description: "CS PhD student at Stanford NLP. Post-training language models to reason, adapt, and act reliably.",
        images: ["/og/home.png"],
        creator: "@ahmedmohsin7338",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
