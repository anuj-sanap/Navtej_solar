import { Container } from "@/components/ui/Container";

export default function Loading() {
  return (
    <main className="grid min-h-[calc(100svh-5rem)] place-items-center bg-background">
      <Container className="flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-semibold text-text-secondary" role="status" aria-live="polite">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-primary" aria-hidden="true" />
          <span className="sr-only">Loading page...</span>
        </div>
      </Container>
    </main>
  );
}
