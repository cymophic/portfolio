import Intro from "@/components/sections/home/Intro";
import About from "@/components/sections/home/About";
import Stats from "@/components/sections/home/Stats";
import Work from "@/components/sections/home/Career";
import Education from "@/components/sections/home/Education";
import Projects from "@/components/sections/home/Projects";
import Contact from "@/components/sections/home/Contact";
import RevealOnScroll from "@/components/ui/RevealOnScroll";

export default function Home() {
  return (
    <div className="mx-auto max-w-4xl w-full flex flex-1 flex-col font-sans gap-24">
      <Intro />
      <RevealOnScroll>
        <About />
      </RevealOnScroll>
      <RevealOnScroll>
        <Work />
      </RevealOnScroll>
      <RevealOnScroll>
        <Education />
      </RevealOnScroll>
      <RevealOnScroll>
        <Projects />
      </RevealOnScroll>
      <RevealOnScroll>
        <Stats />
      </RevealOnScroll>
      <RevealOnScroll>
        <Contact />
      </RevealOnScroll>
    </div>
  );
}
