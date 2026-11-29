"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { IoIosDocument, IoMdFilm } from "react-icons/io";
import { Projects } from "@/components/Projects";
import { SocialLink } from "@/components/SocialLink";

type Lang = "en" | "fr";

const copy = {
  en: {
    role: "Engineering @ Harmoney",
    cv: "CV (2026)",
    motto: "Naive and somewhat ambitious",
    links: "Links",
    projects: "Projects",
    cta: "Go there ->",
    flashm8:
      "Flashcards made easy. A spaced-repetition study app built on active recall: answer from memory, flip, and rate how well you knew it. Review intervals grow as you learn, and decks stay short enough to finish.",
  },
  fr: {
    role: "Ingénierie @ Harmoney",
    cv: "CV (2026)",
    motto: "Naïve et assez ambitieux",
    links: "Liens",
    projects: "Projets",
    cta: "Y aller ->",
    flashm8:
      "Les flashcards, en toute simplicité. Une application de révision espacée fondée sur le rappel actif : répondez de mémoire, retournez la carte et notez à quel point vous la connaissiez. Les intervalles s'allongent à mesure que vous apprenez, et les paquets restent assez courts pour être terminés.",
  },
} satisfies Record<Lang, Record<string, string>>;

export function Home() {
  const [lang, setLang] = useState<Lang>("en");
  const t = copy[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const links = [
    {
      href: "https://linkedin.com/in/jacob-darvin",
      icon: FaLinkedin,
      label: "jacob-darvin",
    },
    {
      href: "https://github.com/jacobdarvin",
      icon: FaGithub,
      label: "jacobdarvin",
    },
    { href: "/cv.pdf", icon: IoIosDocument, label: t.cv },
    {
      href: "mailto:jacobisdarvin@gmail.com",
      icon: FaEnvelope,
      label: "jacobisdarvin@gmail.com",
    },
    { href: "/log", icon: IoMdFilm, label: "log", inverted: true },
  ];

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-6 px-6 pt-16 pb-46">
      <header className="flex items-center gap-4">
        <Image
          src="/moi_1.jpeg"
          alt="Jacob Darvin"
          width={48}
          height={48}
          className="size-12 rounded-full"
          priority
        />
        <div>
          <h1 className="font-medium">Jacob Darvin</h1>
          <p className="text-sm text-muted-foreground">{t.role}</p>
        </div>
        <div
          role="group"
          aria-label="Language"
          className="relative ml-auto grid w-fit grid-cols-2 rounded-full border border-foreground p-0.5 text-xs font-medium"
        >
          <span
            aria-hidden
            className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-foreground transition-transform duration-300 ease-out ${
              lang === "fr" ? "translate-x-full" : "translate-x-0"
            }`}
          />
          {(["en", "fr"] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => setLang(code)}
              className={`relative cursor-pointer rounded-full px-3 py-1 uppercase transition-colors duration-300 ${
                lang === code ? "text-background" : "text-foreground"
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm text-muted-foreground">{t.links}</h2>

        <ul className="flex flex-wrap gap-2">
          {links.map(({ href, icon, label, inverted }) => (
            <li key={href}>
              <SocialLink href={href} icon={icon} inverted={inverted}>
                {label}
              </SocialLink>
            </li>
          ))}
        </ul>
      </section>

      <Projects
        heading={t.projects}
        cta={t.cta}
        projects={[
          {
            name: "flashm8.com",
            href: "https://flashm8.com",
            description: t.flashm8,
          },
        ]}
      >
        <p className="font-serif">{t.motto}</p>
      </Projects>
    </main>
  );
}
