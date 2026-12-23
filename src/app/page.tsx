import { TokenPreview } from "@/components/shell/TokenPreview";

export default function Home() {
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[var(--container-max)] px-4 py-12 sm:px-6 lg:px-8"
    >
      <header className="mb-8">
        <h1 className="font-heading text-3xl font-semibold text-primary sm:text-4xl">
          Devesh Dolas
        </h1>
        <p className="mt-2 text-base text-muted">
          I build agentic AI and LLM systems end to end.
        </p>
      </header>
      <TokenPreview />
    </main>
  );
}
