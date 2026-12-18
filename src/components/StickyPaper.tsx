import React, { useEffect, useState } from 'react';
import { motion, useDragControls, useReducedMotion } from 'motion/react';
import { AlertTriangle, GripVertical, Heart, Lightbulb, LockKeyhole, Pencil, Trash2 } from 'lucide-react';
import type { StickyNote, StickyNoteType } from '../types/domain';
import { LAMMAH_SPRING } from './motion/LammahMotion';

interface StickyPaperProps {
  note: StickyNote;
  memberId: string;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}

const PAPER: Record<StickyNoteType, {
  label: string;
  color: string;
  labelColor: string;
  icon: React.ComponentType<{ className?: string }>;
}> = {
  liked: {
    label: 'أعجبني',
    color: 'lammah-note-liked',
    labelColor: 'text-[#6655A3]',
    icon: ({ className }) => <Heart className={`${className ?? ''} text-red-500 fill-red-500/15`} />,
  },
  suggest: {
    label: 'أقترح',
    color: 'lammah-note-suggest',
    labelColor: 'text-[var(--cxa-indigo)]',
    icon: Lightbulb,
  },
  issue: {
    label: 'واجهتني مشكلة',
    color: 'lammah-note-issue',
    labelColor: 'text-[#A34875]',
    icon: AlertTriangle,
  },
};

type NotePosition = { x: number; y: number };

function readSavedPosition(key: string): NotePosition {
  try {
    const raw = window.localStorage.getItem(key);
    const candidate: unknown = raw ? JSON.parse(raw) : {};
    if (candidate && typeof candidate === 'object') {
      const position = candidate as Partial<NotePosition>;
      if (Number.isFinite(position.x) && Number.isFinite(position.y)) {
        return {
          x: Math.max(-85, Math.min(85, position.x!)),
          y: Math.max(-65, Math.min(65, position.y!)),
        };
      }
    }
  } catch { /* Private browsing may disable storage. */ }
  return { x: 0, y: 0 };
}

export function StickyPaper({ note, memberId, index, onEdit, onDelete }: StickyPaperProps) {
  const controls = useDragControls();
  const reducedMotion = useReducedMotion();
  const [canDrag, setCanDrag] = useState(false);
  const storageKey = `lammah_note_position_${memberId}_${note.id}`;
  const [position, setPosition] = useState<NotePosition>(() =>
    typeof window === 'undefined' ? { x: 0, y: 0 } : readSavedPosition(storageKey)
  );

  useEffect(() => {
    setPosition(readSavedPosition(storageKey));
  }, [storageKey]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const update = () => setCanDrag(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const paper = PAPER[note.type];
  const Icon = paper.icon;
  const tilt = index % 3 === 0 ? -1.8 : index % 3 === 1 ? 1.5 : -0.5;
  const handleDragEnd: React.ComponentProps<typeof motion.article>['onDragEnd'] = (_, info) => {
    const next = {
      x: Math.max(-85, Math.min(85, position.x + info.offset.x)),
      y: Math.max(-65, Math.min(65, position.y + info.offset.y)),
    };
    setPosition(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch { /* Only decorative positions depend on local storage. */ }
  };

  return (
    <motion.article
      layout
      initial={reducedMotion ? false : { opacity: 0, scale: 0.92, rotate: tilt - 4 }}
      animate={{ opacity: 1, scale: 1, rotate: canDrag?tilt:0 }}
      exit={{ opacity: 0, scale: 0.92 }}
      whileHover={reducedMotion||!canDrag ? undefined : { scale: 1.035, rotate: 0, y: position.y - 5 }}
      whileDrag={{ scale: 1.04, rotate: 0, zIndex: 12 }}
      transition={{ ...LAMMAH_SPRING, delay: reducedMotion ? 0 : Math.min(index, 5) * 0.075 }}
      drag={canDrag}
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragElastic={0.04}
      dragConstraints={{ left: -85, right: 85, top: -65, bottom: 65 }}
      onDragEnd={handleDragEnd}
      onDoubleClick={onEdit}
      style={{ x: canDrag?position.x:0, y: canDrag?position.y:0, rotate: canDrag?tilt:0 }}
      className={`lammah-paper-note ${paper.color} relative isolate flex h-full min-h-[250px] flex-col justify-between rounded-[var(--cxa-radius-sm)] border px-5 pb-4 pt-8 text-[var(--cxa-ink-text)]`}
      aria-label={`ملاحظة ${paper.label}: ${note.topic || note.content.slice(0, 30)}`}
    >
      {index % 2 === 0 ? (
        <button
          type="button"
          onDoubleClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => { event.stopPropagation(); if (canDrag) controls.start(event); }}
          aria-label="اسحب الدبوس لترتيب الورقة"
          title={canDrag ? 'اسحب لترتيب الورقة' : 'ملاحظة مثبتة'}
          className="lammah-paper-pin absolute -top-2 left-1/2 z-10 -translate-x-1/2 cursor-grab active:cursor-grabbing"
        />
      ) : (
        <button
          type="button"
          onDoubleClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => { event.stopPropagation(); if (canDrag) controls.start(event); }}
          aria-label="اسحب اللاصق لترتيب الورقة"
          title={canDrag ? 'اسحب لترتيب الورقة' : 'ملاحظة مثبتة'}
          className="lammah-note-tape absolute -top-2 left-1/2 z-10 h-4 w-[72px] -translate-x-1/2 -rotate-3 cursor-grab rounded-sm"
        />
      )}

      <div>
        <div className="flex items-start justify-between gap-2 border-b border-black/10 pb-3 dark:border-white/15">
          <div className={`min-w-0 flex items-center gap-2 text-sm font-bold ${paper.labelColor}`}>
            <Icon className="h-4 w-4 shrink-0" />
            <span className="shrink-0">{paper.label}</span>
            {note.topic && <span className="truncate text-xs font-normal opacity-85">· {note.topic}</span>}
          </div>
          <div className="flex shrink-0 gap-1">
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={onEdit}
              className="rounded-lg p-2 transition-colors hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--cxa-indigo)] dark:hover:bg-white/10"
              title="تعديل الورقة"
              aria-label="تعديل الملاحظة"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={onDelete}
              className="rounded-lg p-2 transition-colors hover:bg-red-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
              title="حذف الورقة"
              aria-label="حذف الملاحظة"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
        <p className="mt-4 max-h-[210px] overflow-y-auto whitespace-pre-line break-words text-[15px] leading-[1.85]">
          {note.content}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-black/10 pt-3 text-[11px] opacity-75 dark:border-white/15">
        <span className="flex items-center gap-1">
          <LockKeyhole className="h-3.5 w-3.5" />
          تظهر لك ولإدارة الجمعية
        </span>
        <span className="shrink-0 tabular-nums">{new Date(note.updatedAt).toLocaleDateString('ar-SA', { day: 'numeric', month: 'short' })}</span>
      </div>
      <GripVertical className="pointer-events-none absolute bottom-2 left-2 h-3.5 w-3.5 opacity-25 lg:block hidden" />
    </motion.article>
  );
}
