"use client";

import { useMemo, useState } from "react";
import type { SeedProject, SeedProjectStatus } from "@/data/seed";
import {
  DEFAULT_PROJECT_FILTERS,
  extractAvailableYears,
  filterAndSortProjects,
  PROJECT_TABS,
  type ProjectCategoryTab,
  type ProjectSortMode,
} from "@/lib/filter";
import { STATUS_META } from "@/lib/project-status";
import { ProjectCard } from "./ProjectCard";

interface TrainingGroundsSectionProps {
  projects: SeedProject[];
}

const STATUS_OPTIONS = Object.keys(STATUS_META) as SeedProjectStatus[];

export function TrainingGroundsSection({
  projects,
}: TrainingGroundsSectionProps) {
  const [tab, setTab] = useState<ProjectCategoryTab>(
    DEFAULT_PROJECT_FILTERS.tab,
  );
  const [status, setStatus] = useState<SeedProjectStatus | "all">(
    DEFAULT_PROJECT_FILTERS.status,
  );
  const [year, setYear] = useState<string>(DEFAULT_PROJECT_FILTERS.year);
  const [query, setQuery] = useState<string>(DEFAULT_PROJECT_FILTERS.query);
  const [sort, setSort] = useState<ProjectSortMode>(
    DEFAULT_PROJECT_FILTERS.sort,
  );

  const availableYears = useMemo(
    () => extractAvailableYears(projects),
    [projects],
  );

  const filtered = useMemo(
    () =>
      filterAndSortProjects(projects, {
        tab,
        status,
        year,
        query,
        sort,
      }),
    [projects, tab, status, year, query, sort],
  );

  const hasActiveFilters =
    tab !== "all" ||
    status !== "all" ||
    year !== "all" ||
    query.trim().length > 0;

  function resetFilters() {
    setTab("all");
    setStatus("all");
    setYear("all");
    setQuery("");
  }

  return (
    <section
      id="training-grounds"
      aria-labelledby="heading-training-grounds"
      className="scroll-mt-28 border-t border-hud py-[var(--section-py)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2
            id="heading-training-grounds"
            className="font-heading text-2xl font-semibold text-primary sm:text-3xl"
          >
            <span data-lore-only>Training Grounds / </span>
            <span>All Projects</span>
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">
            Complete build log combining shipped missions, hackathon prototypes, and research studies.
          </p>
        </div>

        <p
          aria-live="polite"
          className="font-mono text-xs text-muted tabular-nums"
        >
          Showing {filtered.length} of {projects.length} builds
        </p>
      </div>

      {/* Segmented category tabs + Search & Filter bar */}
      <div className="mt-5 space-y-3">
        <div
          role="group"
          aria-label="Filter projects by domain"
          className="inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-hud bg-surface p-1.5"
        >
          {PROJECT_TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(item.id)}
                className={`min-h-9 rounded-[10px] px-3.5 py-1.5 font-mono text-xs font-medium transition-colors active:scale-[0.96] ${
                  active
                    ? "bg-accent-gold text-accent-gold-fg"
                    : "text-muted hover:bg-elevated hover:text-primary"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="min-w-[12rem] flex-1">
            <label htmlFor="project-archive-search" className="sr-only">
              Search projects by title, summary, or technology
            </label>
            <input
              id="project-archive-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, stack, or metric..."
              className="min-h-10 w-full rounded-xl border border-hud bg-surface px-3.5 py-2 text-sm text-primary placeholder:text-muted"
            />
          </div>

          <div>
            <label htmlFor="project-status-filter" className="sr-only">
              Filter by project status
            </label>
            <select
              id="project-status-filter"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as SeedProjectStatus | "all")
              }
              className="min-h-10 rounded-xl border border-hud bg-surface px-3 py-2 font-mono text-xs text-primary"
            >
              <option value="all">Status: All</option>
              {STATUS_OPTIONS.map((key) => (
                <option key={key} value={key}>
                  Status: {STATUS_META[key].label}
                </option>
              ))}
            </select>
          </div>

          {availableYears.length > 0 ? (
            <div>
              <label htmlFor="project-year-filter" className="sr-only">
                Filter by project year
              </label>
              <select
                id="project-year-filter"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="min-h-10 rounded-xl border border-hud bg-surface px-3 py-2 font-mono text-xs text-primary"
              >
                <option value="all">Year: All</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Year: {yr}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div>
            <label htmlFor="project-sort-mode" className="sr-only">
              Sort projects
            </label>
            <select
              id="project-sort-mode"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as ProjectSortMode)
              }
              className="min-h-10 rounded-xl border border-hud bg-surface px-3 py-2 font-mono text-xs text-primary"
            >
              <option value="strength">Sort: Strength</option>
              <option value="newest">Sort: Newest</option>
            </select>
          </div>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-10 rounded-xl border border-hud bg-elevated px-3 py-2 font-mono text-xs text-muted transition-colors hover:text-primary active:scale-[0.96]"
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="pf-card-list mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <div
              key={project.id}
              id={`project-${project.id}`}
              className="min-w-0 scroll-mt-28"
            >
              <ProjectCard
                project={project}
                variant="standard"
                showDossierLink
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-hud bg-surface p-8 text-center">
          <p className="text-sm text-muted">
            No projects match the selected filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-3 inline-flex min-h-10 items-center rounded-xl border border-hud bg-elevated px-4 py-2 font-mono text-xs text-primary transition-colors hover:border-accent-blue active:scale-[0.96]"
          >
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
