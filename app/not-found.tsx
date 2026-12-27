import type { Metadata } from "next";
import Link from "next/link";
import { Head } from "@/components/Head";

export const metadata: Metadata = { title: "Page not found, Mind the Ears (demo)" };

export default function NotFound() {
  return (
    <main>
      <div className="stage">
        <h1>
          <span>Cut too</span> <span>short</span>
        </h1>
        <Head cut="buzz" beard="none" happy={false} />
      </div>
      <div className="flex flex-col items-center gap-6 self-center py-12 text-center min-[900px]:col-start-2">
        <p className="max-w-md text-xl text-balance">
          There is no page here. We took a little too much off, and it does not grow back.
        </p>
        <Link href="/" className="main-button inline-flex items-center">
          Back to the chair
        </Link>
      </div>
    </main>
  );
}
