"use client";

import { useState } from "react";

export type Project = {
  name: string;
  href: string;
  description: string;
};

type ProjectsProps = {
  heading: string;
  cta: string;
  projects: Project[];
  /** Rendered below the project description (or the buttons when none is open). */
  children?: React.ReactNode;
};

const pill =
  "inline-flex cursor-pointer items-center rounded-full border border-foreground px-4 py-2 text-sm font-medium transition-colors";

export function Projects({ heading, cta, projects, children }: ProjectsProps) {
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

      <div className="absolute inset-x-0 top-full mt-3 flex flex-col items-start gap-6">
        {project && (
          <div
            key={`${project.name}-${project.description}`}
            className="flex animate-fade-in flex-col items-start gap-3"
          >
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
