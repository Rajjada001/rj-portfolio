import { Shell } from "@/components/site/Shell";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { Experience } from "@/components/site/Experience";
import { Work } from "@/components/site/Work";
import { Skills } from "@/components/site/Skills";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";

// Server-rendered top to bottom. Client code is limited to the shell (smooth scroll, cursor, nav
// states), the hero's tile board, the buttons' magnetic pull, the project demos and the scroll scenes.
export default function Home() {
  return (
    <Shell>
      <Nav />
      <main id="main">
        <Hero />
        <Experience />
        <Work />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </Shell>
  );
}
