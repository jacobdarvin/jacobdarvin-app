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
  const project = projects.find((p) => p.name === selected);

  return (
    <section className="relative flex flex-col gap-3">
      <h2 className="text-sm text-muted-foreground">{heading}</h2>

      <ul className="flex flex-wrap gap-2">
        {projects.map(({ name }) => {
          const isSelected = name === selected;
          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(isSelected ? null : name)}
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

      <div className="absolute inset-x-0 top-full mt-3 flex flex-col items-start gap-6 pb-16">
        {project && (
          <div
            key={project.name}
            className="flex w-full animate-fade-in flex-col items-start gap-3"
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
              className="w-full"
            >
              <CarouselContent className="-ml-3">
                {project.screenshots.map(({ src, alt }) => (
                  <CarouselItem
                    key={src}
                    className={
                      project.desktop ? "pl-3" : "basis-1/2 pl-3 sm:basis-1/3"
                    }
                  >
                    <Image
                      src={src}
                      alt={alt}
                      width={project.desktop ? 2880 : 786}
                      height={project.desktop ? 1800 : 1704}
                      sizes={
                        project.desktop
                          ? "(min-width: 672px) 624px, 100vw"
                          : "(min-width: 640px) 216px, 50vw"
                      }
                      className="h-auto w-full rounded-xl border"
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

            <p className="text-sm text-muted-foreground">
              {project.description}
            </p>
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${pill} hover:bg-accent`}
            >
              {cta}
            </a>
          </div>
        )}

        {children}
      </div>
    </section>
  );
}
