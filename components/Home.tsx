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
    rerack:
      "A gym log built for the phone. Follow a weekly program, log a set in one tap, and start from the weights you lifted last time. It's my own training log, so it sits behind a login for now.",
    frerack:
      "A French study tracker for the TEF Canada. See the day's two study blocks, log one in a few seconds, and review past mistakes with spaced repetition. It works offline. It's my own study log, so it sits behind a login for now.",
    mixrr:
      "A DJ mixer in your browser for blending house songs you already own. Two decks stay in sync while you cut the bass, loop, filter, echo and crossfade, with a keyboard, mouse or gamepad. Your songs never leave your device.",
    screenshots: "screenshots",
    previous: "Previous screenshots",
    next: "Next screenshots",
    flashm8Home: "flashm8 home page with a sample flashcard",
    flashm8Card: "A flashcard asking for the capital of Kenya",
    flashm8Answer: "The flipped card, with four buttons to rate your recall",
    flashm8Dashboard: "Dashboard with cards due today and upcoming reviews",
    flashm8Decks: "List of flashcard decks",
    rerackWorkout: "Logging the third set of a dumbbell bench press",
    rerackToday: "The next workout and its four exercises",
    rerackSession:
      "A finished workout, with weight, reps and effort for each set",
    rerackHistory: "List of past workouts",
    rerackProgram: "The weekly program, day by day",
    frerackToday: "Today's two French study blocks, one of them done",
    frerackReview: "A sentence to correct from memory",
    frerackErrors: "List of past mistakes with their corrections",
    frerackProgress: "Study hours per week against the goal",
    frerackRoadmap: "The course roadmap up to the exam",
    mixrrMixing: "Two songs playing in sync, with their waveforms lined up",
    mixrrFade: "Crossfading to the second song",
    mixrrLoop: "The second song looping four bars",
    mixrrStart: "Two empty decks, waiting for songs",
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
    rerack:
      "Un carnet de musculation pensé pour le téléphone. Suivez un programme hebdomadaire, notez une série d'un seul geste et repartez des charges de la dernière séance. C'est mon propre carnet d'entraînement, donc l'accès est protégé pour l'instant.",
    frerack:
      "Un carnet d'étude du français pour préparer le TEF Canada. Consultez les deux blocs du jour, notez une séance en quelques secondes et révisez vos erreurs grâce à la répétition espacée. L'application fonctionne hors ligne. C'est mon propre carnet d'étude, donc l'accès est protégé pour l'instant.",
    mixrr:
      "Une table de mixage dans votre navigateur, pour enchaîner les morceaux house que vous avez déjà. Les deux platines restent synchronisées pendant que vous coupez les basses, créez des boucles, ajoutez un filtre ou un écho et passez d'un morceau à l'autre, au clavier, à la souris ou à la manette. Vos morceaux ne quittent jamais votre appareil.",
    screenshots: "captures d'écran",
    previous: "Captures précédentes",
    next: "Captures suivantes",
    flashm8Home: "Page d'accueil de flashm8 avec un exemple de carte",
    flashm8Card: "Une carte demandant la capitale du Kenya",
    flashm8Answer:
      "La carte retournée, avec quatre boutons pour noter sa réponse",
    flashm8Dashboard:
      "Tableau de bord avec les cartes du jour et les révisions à venir",
    flashm8Decks: "Liste des paquets de cartes",
    rerackWorkout:
      "Saisie de la troisième série de développé couché aux haltères",
    rerackToday: "La prochaine séance et ses quatre exercices",
    rerackSession:
      "Une séance terminée, avec charge, répétitions et effort par série",
    rerackHistory: "Liste des séances passées",
    rerackProgram: "Le programme hebdomadaire, jour par jour",
    frerackToday: "Les deux blocs d'étude du jour, dont un terminé",
    frerackReview: "Une phrase à corriger de mémoire",
    frerackErrors: "Liste des erreurs passées avec leurs corrections",
    frerackProgress: "Heures d'étude par semaine par rapport à l'objectif",
    frerackRoadmap: "Le parcours des cours jusqu'à l'examen",
    mixrrMixing: "Deux morceaux synchronisés, avec leurs formes d'onde alignées",
    mixrrFade: "Fondu enchaîné vers le deuxième morceau",
    mixrrLoop: "Le deuxième morceau en boucle sur quatre mesures",
    mixrrStart: "Deux platines vides, en attente de morceaux",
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
        screenshotsLabel={t.screenshots}
        previousLabel={t.previous}
        nextLabel={t.next}
        projects={[
          {
            name: "flashm8",
            href: "https://flashm8.com",
            description: t.flashm8,
            screenshots: [
              { src: "/projects/flashm8/home.png", alt: t.flashm8Home },
              { src: "/projects/flashm8/card.png", alt: t.flashm8Card },
              { src: "/projects/flashm8/answer.png", alt: t.flashm8Answer },
              {
                src: "/projects/flashm8/dashboard.png",
                alt: t.flashm8Dashboard,
              },
              { src: "/projects/flashm8/decks.png", alt: t.flashm8Decks },
            ],
          },
          {
            name: "Rerack",
            href: "https://rerack-production.up.railway.app/",
            description: t.rerack,
            screenshots: [
              { src: "/projects/rerack/workout.png", alt: t.rerackWorkout },
              { src: "/projects/rerack/today.png", alt: t.rerackToday },
              { src: "/projects/rerack/session.png", alt: t.rerackSession },
              { src: "/projects/rerack/history.png", alt: t.rerackHistory },
              { src: "/projects/rerack/program.png", alt: t.rerackProgram },
            ],
          },
          {
            name: "Frerack",
            href: "https://frerack-production.up.railway.app/",
            description: t.frerack,
            screenshots: [
              { src: "/projects/frerack/today.png", alt: t.frerackToday },
              { src: "/projects/frerack/review.png", alt: t.frerackReview },
              { src: "/projects/frerack/errors.png", alt: t.frerackErrors },
              { src: "/projects/frerack/progress.png", alt: t.frerackProgress },
              { src: "/projects/frerack/roadmap.png", alt: t.frerackRoadmap },
            ],
          },
          {
            name: "mixrr.",
            href: "https://mixrr.up.railway.app/",
            description: t.mixrr,
            desktop: true,
            screenshots: [
              { src: "/projects/mixrr/mixing.png", alt: t.mixrrMixing },
              { src: "/projects/mixrr/fade.png", alt: t.mixrrFade },
              { src: "/projects/mixrr/loop.png", alt: t.mixrrLoop },
              { src: "/projects/mixrr/start.png", alt: t.mixrrStart },
            ],
          },
        ]}
      >
        <p className="font-serif">{t.motto}</p>
      </Projects>
    </main>
  );
}
