import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
    metadataBase: new URL("https://ahmd-mohsin.github.io"),
    title: "Muhammad Ahmed Mohsin",
    description:
        "Muhammad Ahmed Mohsin, CS PhD student at Stanford NLP. Research on post-training language models, alignment, and the security of coding agents.",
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
