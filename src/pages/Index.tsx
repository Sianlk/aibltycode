import { Header } from "@/components/layout/Header";
import { HeroSection } from "@/components/landing/HeroSection";
import { Seo } from "@/components/seo/Seo";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Seo
        title="AIblty | Learn to Code, Build Apps & Master Tech Through Play"
        description="Learn coding, web development, AI, cybersecurity, data and game dev from absolute zero. 790+ interactive lessons and 30+ games for kids, teens and adults."
        path="/"
      />
      <Header />
      <HeroSection />
      <section className="mx-auto max-w-5xl px-6 py-12" aria-labelledby="workbench-title">
        <h2 id="workbench-title" className="text-2xl font-bold">Skills Workbench</h2>
        <p className="mt-2 text-muted-foreground">Learn a concept, play a short challenge, and solve a new problem on your own.</p>
        <a className="mt-4 inline-block font-semibold text-primary underline" href={`${import.meta.env.BASE_URL}skills-workbench.html`}>
          Open Skills Workbench
        </a>
      </section>
    </div>
  );
};

export default Index;