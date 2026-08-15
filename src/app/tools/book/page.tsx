import Link from "next/link";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Chess Book Diagrams — Permission-Only Import",
  description:
    "Import diagrams you have the right to use. Aether will not ingest or reproduce copyrighted books.",
  path: "/tools/book",
  keywords: ["chess book diagram", "chess fen from book"],
});

export default function BookToolPage() {
  return (
    <div className="max-w-xl mx-auto space-y-4 page-enter">
      <h1 className="text-3xl font-semibold">Book diagrams</h1>
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
        Upload a photo of a diagram you own or have license to use. We convert one position — we do
        not OCR or store entire books. Do not upload pirated PDFs.
      </p>
      <Link href="/tools/image" className="btn btn-primary">
        Import a diagram photo
      </Link>
    </div>
  );
}
