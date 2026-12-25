import Link from "next/link";
import { HomeSearch } from "@/components/home/home-search";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center gap-5 px-4 py-20 text-center sm:px-6">
      <span className="font-mono text-sm font-semibold text-primary">404</span>
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        The page or app you requested could not be found. Try searching the
        catalog instead.
      </p>
      <div className="flex w-full justify-center">
        <HomeSearch />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
        <Button asChild>
          <Link href="/apps">Browse catalog</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
