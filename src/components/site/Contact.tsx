import { contact, copy } from "@/content/resume";
import { Btn } from "./Btn";
import { mailto } from "./Nav";
import { ContactScene } from "./scenes";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-h" className="relative mt-[clamp(120px,14vw,200px)] min-h-[100svh]">
      <div data-wipe className="flex min-h-[100svh] flex-col justify-between bg-(--l-yellow) px-[clamp(20px,4vw,64px)] pb-10 pt-[clamp(120px,14vw,180px)] text-[#101113]">
        <div className="mx-auto w-full max-w-[1520px]">
          <h2 id="contact-h" data-big className="l-display text-[clamp(3.6rem,10vw,11rem)]">
            {copy.contact.heading[0]}
            <br />
            {copy.contact.heading[1]}
          </h2>
          <p className="mt-8 max-w-[48ch] text-[1.1875rem] font-medium leading-relaxed">{copy.contact.lede}</p>
          <a href={mailto} data-cursor="Email" className="mt-8 inline-block break-all text-[clamp(1.5rem,3.4vw,3.25rem)] font-bold tracking-[-0.02em] underline decoration-[3px] underline-offset-[0.2em]">
            {contact.email}
          </a>
          <div className="mt-10 flex flex-wrap gap-3">
            <Btn href={mailto} dark cursor="Email">Write an email</Btn>
            <Btn href={contact.linkedin} dark external cursor="Open">LinkedIn</Btn>
            <Btn href={contact.github} dark external cursor="Open">GitHub</Btn>
          </div>
        </div>
      </div>
      <ContactScene />
    </section>
  );
}
