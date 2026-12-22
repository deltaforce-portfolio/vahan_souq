"use client";
/* Replaces the root layout when the layout itself fails, so it brings its own document, styles and theme. */
import "./globals.css";
import { RotateCw } from "lucide-react";
import { OhNoo, SketchButton } from "@/components/common/feedback/oh-noo";
import { themeInitScript } from "@/components/layout/theme-toggle";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  console.error(error);
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="antialiased">
        <title>Something went wrong · Vahan Souq</title>
        <OhNoo message="You’ve caught us at a bad time. Check back in when we’ve got hold of our car.">
          <SketchButton tone="primary" onClick={() => { retry(); setTimeout(() => window.location.reload(), 1200); }}>
            <RotateCw className="h-4 w-4" aria-hidden /> Reload
          </SketchButton>
        </OhNoo>
      </body>
    </html>
  );
}
