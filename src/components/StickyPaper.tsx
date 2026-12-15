import React, { useEffect, useState } from 'react';
import { motion, useDragControls } from 'motion/react';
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
  tape: string;
  icon: React.ComponentType<{ className?: string }>;
}> = {
  liked: {
    label: 'أعجبني',
    color: 'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-line)] dark:border-[var(--cxa-line)]',
    labelColor: 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]',
    tape: 'bg-[var(--cxa-surface)]/70',
    icon: Heart,
  },
  suggest: {
    label: 'أقترح',
    color: 'bg-[var(--cxa-mist)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-indigo)] dark:border-[var(--cxa-indigo)]',
    labelColor: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]',
    tape: 'bg-[var(--cxa-indigo)]/70',
    icon: Lightbulb,
  },
  issue: {
    label: 'واجهتني مشكلة',
    color: 'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-error-soft)] border-[var(--cxa-line)] dark:border-[var(--cxa-error-text)]',
    labelColor: 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-lavender)]',
    tape: 'bg-[var(--cxa-surface)]/70',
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
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      whileHover={{ scale: 1.025, rotate: 0 }}
      whileDrag={{ scale: 1.04, rotate: 0, zIndex: 12 }}
      transition={LAMMAH_SPRING}
      drag={canDrag}
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragElastic={0.04}
      dragConstraints={{ left: -85, right: 85, top: -65, bottom: 65 }}
      onDragEnd={handleDragEnd}
      onDoubleClick={onEdit}
      style={{ x: position.x, y: position.y, rotate: tilt }}
      className={`lammah-paper-note ${paper.color} relative isolate flex h-full min-h-[250px] flex-col justify-between rounded-[var(--cxa-radius-sm)] border px-5 pb-4 pt-8 text-[var(--cxa-indigo)] dark:text-[var(--cxa-slate)]`}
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
          className={`absolute -top-2 left-1/2 z-10 h-4 w-[72px] -translate-x-1/2 -rotate-3 cursor-grab rounded-[var(--cxa-radius-sm)] shadow-sm backdrop-blur-[2px] ${paper.tape}`}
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
