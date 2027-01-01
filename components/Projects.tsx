"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export type Screenshot = {
  src: string;
  alt: string;
};

export type Project = {
  name: string;
  href: string;
  description: string;
  /** Phone-sized captures, 786 × 1704, or 2880 × 1800 when `desktop`. */
  screenshots: Screenshot[];
  desktop?: boolean;
};

type ProjectsProps = {
  heading: string;
  cta: string;
  screenshotsLabel: string;
  previousLabel: string;
  nextLabel: string;
  projects: Project[];
  /** Rendered below the project description (or the buttons when none is open). */
  children?: React.ReactNode;
};

const pill =
  "inline-flex cursor-pointer items-center rounded-full border border-foreground px-4 py-2 text-sm font-medium transition-colors";

// Screenshots take the height the rest of the page leaves, so nothing scrolls.
// shortcut: the rem values are the measured height of everything else, update them when adding links or projects.
const shotHeight =
  "[--shot:clamp(6rem,100dvh-34rem,27rem)] sm:[--shot:clamp(6rem,100dvh-29rem,27rem)]";

export function Projects({
  heading,
  cta,
  screenshotsLabel,
  previousLabel,
  nextLabel,
  projects,
  children,
}: ProjectsProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  // Stays set after closing, so there is something to show while it shrinks.
  const project = projects.find((p) => p.name === selected);

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm text-muted-foreground">{heading}</h2>

      <ul className="flex flex-wrap gap-2">
        {projects.map(({ name }) => {
          const isSelected = open && name === selected;
          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelected(name);
                  setOpen(!isSelected);
                }}
                className={`${pill} ${
                  isSelected
                    ? "bg-foreground text-background outline-1 -outline-offset-4 outline-background"
                    : "hover:bg-accent"
                }`}
              >
                {name}
              </button>
            </li>
          );
        })}
      </ul>

      {/* Grows and shrinks, so the centered page glides along. */}
      <div
        className={`grid transition-[grid-template-rows,margin,opacity,visibility] duration-300 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "invisible -mt-3 grid-rows-[0fr] opacity-0"
        }`}
      >
        {project && (
          <div
            key={project.name}
            className="-m-1 flex min-h-0 min-w-0 animate-fade-in flex-col items-start gap-3 overflow-hidden p-1"
          >
            <Carousel
              aria-label={`${project.name}: ${screenshotsLabel}`}
              opts={{
                align: "start",
                slidesToScroll: "auto",
                breakpoints: {
                  "(prefers-reduced-motion: reduce)": { duration: 0 },
                },
              }}
              className={`w-full ${shotHeight} ${
                project.desktop ? "max-w-[calc(var(--shot)*1.6)]" : ""
              }`}
            >
              <CarouselContent className="-ml-3">
                {project.screenshots.map(({ src, alt }) => (
                  <CarouselItem
                    key={src}
                    className={project.desktop ? "pl-3" : "basis-auto pl-3"}
                  >
                    <Image
                      src={src}
                      alt={alt}
                      loading="eager"
                      width={project.desktop ? 2880 : 786}
                      height={project.desktop ? 1800 : 1704}
                      sizes={
                        project.desktop
                          ? "(min-width: 672px) 624px, 100vw"
                          : "200px"
                      }
                      className={`rounded-xl border ${
                        project.desktop
                          ? "h-auto w-full"
                          : "h-(--shot) w-auto max-w-none"
                      }`}
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious
                aria-label={previousLabel}
                className="left-2 size-9 disabled:opacity-0"
              />
              <CarouselNext
                aria-label={nextLabel}
                className="right-2 size-9 disabled:opacity-0"
              />
            </Carousel>

            <div className="flex w-full items-center justify-between gap-3 sm:flex-col sm:items-start">
              <p className="text-sm text-muted-foreground">
                {project.description}
              </p>
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${pill} shrink-0 hover:bg-accent`}
              >
                {cta}
              </a>
            </div>
          </div>
        )}
      </div>

      {children}
    </section>
  );
}
