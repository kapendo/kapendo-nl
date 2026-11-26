"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Hammer, MapPin, CheckCircle2 } from "lucide-react";
import { ProjectItem } from "@/data/projects";

export function ProjectCard({ project }: { project: ProjectItem }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden flex flex-col">
      <div className="relative aspect-[16/10] bg-kapendo-slate overflow-hidden">
        {!imgError && project.image ? (
          <Image
            src={project.image}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-kapendo-charcoal via-kapendo-slate to-kapendo-forest text-white">
            <Hammer
              className="w-8 h-8 text-kapendo-goldLight mb-2"
              aria-hidden="true"
            />
            <span className="text-xs uppercase tracking-widest text-kapendo-goldLight font-semibold">
              {project.category}
            </span>
            <p className="text-xs text-stone-300 mt-1">
              Projectfoto volgt binnenkort
            </p>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-md bg-kapendo-charcoal/90 backdrop-blur-sm text-kapendo-goldLight text-xs font-semibold border border-kapendo-gold/30">
            {project.category}
          </span>
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
            <MapPin className="w-3.5 h-3.5 text-kapendo-emerald" aria-hidden="true" />
            <span>{project.location}</span>
          </div>

          <h3 className="font-serif text-xl font-bold text-stone-900">
            {project.title}
          </h3>

          <p className="text-sm text-stone-600 leading-relaxed">
            {project.summary}
          </p>
        </div>

        <ul className="pt-4 border-t border-stone-100 space-y-1.5">
          {project.specs.map((spec) => (
            <li
              key={spec}
              className="flex items-center gap-2 text-xs font-medium text-stone-700"
            >
              <CheckCircle2
                className="w-4 h-4 text-kapendo-emerald shrink-0"
                aria-hidden="true"
              />
              <span>{spec}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
