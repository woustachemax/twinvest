import Footer from "@/components/Footer";
import Hero from "@/components/hero/Hero";
import BuildLog from "@/components/log/BuildLog";
import Topics from "@/components/topics/Topics";

export default function Page() {
  return (
    <>
      <main>
        <Hero />
        <Topics />
        <BuildLog />
      </main>
      <Footer />
    </>
  );
}
