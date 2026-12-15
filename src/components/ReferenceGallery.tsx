import React, { useState } from 'react';
import { ImagePlus, Trash2, ArrowUpRight } from 'lucide-react';
import { ReferenceItem } from '../types/encaje';

interface ReferenceGalleryProps {
  references: ReferenceItem[];
  activeId: string;
  onSelectReference: (item: ReferenceItem) => void;
  onDeleteUserReference: (id: string) => void;
  onTriggerUpload: () => void;
}

export const ReferenceGallery: React.FC<ReferenceGalleryProps> = ({
  references,
  activeId,
  onSelectReference,
  onDeleteUserReference,
  onTriggerUpload,
}) => {
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  return (
    <div className="flex-1 overflow-y-auto bg-[#F6F6F4] dark:bg-[#0E0E10]">
      <div className="max-w-6xl mx-auto px-6 py-10 md:py-14 space-y-10">
        {/* Clean Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-black/10 dark:border-white/10 pb-8">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight text-balance">
              Referencias de estudio
            </h1>
            <p className="text-sm md:text-base text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
              Carga cualquier fotografía o ilustración desde tu dispositivo, o practica encaje y proporciones sobre los estudios académicos incluidos.
            </p>
          </div>
          <button
            type="button"
            onClick={onTriggerUpload}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#141416] text-white dark:bg-[#CCFF00] dark:text-[#0E0E10] text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" />
            <span>Añadir imagen local</span>
          </button>
        </div>

        {/* 3-Column Studio Reference Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {references.map((item) => {
            const isActive = item.id === activeId;
            const hasFailed = failedIds[item.id];

            return (
              <article
                key={item.id}
                onClick={() => onSelectReference(item)}
                className="group cursor-pointer flex flex-col gap-3.5"
              >
                {/* Framed Artwork Container */}
                <div
                  className={`relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#18181B] transition-all duration-200 ${
                    isActive
                      ? 'ring-2 ring-[#141416] dark:ring-[#CCFF00] ring-offset-2 ring-offset-[#F6F6F4] dark:ring-offset-[#0E0E10]'
                      : 'border border-black/10 dark:border-white/10 group-hover:border-black/30 dark:group-hover:border-white/30'
                  }`}
                >
                  {!hasFailed ? (
                    <img
                      src={item.src}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#A1A1AA] p-4 text-center">
                      <ImagePlus className="w-6 h-6 opacity-60" />
                      <span className="text-xs">{item.title}</span>
                    </div>
                  )}

                  {/* Measured bottom scrim only when hovered or active */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end justify-between p-4">
                    <span className="text-xs font-medium text-white flex items-center gap-1">
                      <span>Abrir en lienzo</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  {item.isUserUpload && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteUserReference(item.id);
                      }}
                      aria-label={`Eliminar ${item.title}`}
                      className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-black/70 text-white hover:bg-red-600 transition-colors flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Unboxed Editorial Metadata (Zero-Pill Discipline) */}
                <div className="space-y-1 px-0.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="text-base font-semibold tracking-tight truncate">
                      {item.title}
                    </h2>
                    {isActive && (
                      <span className="text-xs font-medium text-[#141416] dark:text-[#CCFF00] shrink-0">
                        En lienzo
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#6B6B73] dark:text-[#8E8E98]">
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{item.aspectLabel}</span>
                  </div>
                  <p className="text-xs text-[#52525B] dark:text-[#A1A1AA] leading-relaxed">
                    {item.studyFocus}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
