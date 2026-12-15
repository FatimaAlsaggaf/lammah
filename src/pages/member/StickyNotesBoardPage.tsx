import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Heart,
  Lightbulb,
  Lock,
  Plus,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import type { StickyNote, StickyNoteType } from '../../types/domain';
import { StickyPaper } from '../../components/StickyPaper';
import { LAMMAH_EASE, LAMMAH_SPRING } from '../../components/motion/LammahMotion';

const NOTE_META: Record<
  StickyNoteType,
  {
    label: string;
    cardClass: string;
    tapeClass: string;
    accentText: string;
    icon: React.ComponentType<{ className?: string }>;
    placeholder: string;
  }
> = {
  liked: {
    label: 'أعجبني',
    cardClass:
      'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-indigo)]/25 dark:border-[var(--cxa-indigo)]/35',
    tapeClass: 'bg-[var(--cxa-indigo)]/45 dark:bg-[var(--cxa-indigo)]/55',
    accentText: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]',
    icon: Heart,
    placeholder: 'شاركنا تجربة أو ورشة أو خدمة أعجبتك في الجمعية...',
  },
  suggest: {
    label: 'أقترح',
    cardClass:
      'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-ink)] border-[var(--cxa-line)] dark:border-[var(--cxa-gold)]/22',
    tapeClass: 'bg-[var(--cxa-indigo)]/45 dark:bg-[var(--cxa-indigo)]/60',
    accentText: 'text-[var(--cxa-indigo)] dark:text-[var(--cxa-gold)]',
    icon: Lightbulb,
    placeholder: 'ما الفكرة أو الورشة أو التحسين الذي تقترحه للجمعية؟',
  },
  issue: {
    label: 'واجهتني مشكلة',
    cardClass:
      'bg-[var(--cxa-surface)] dark:bg-[var(--cxa-error-soft)] border-[var(--cxa-amber-text)]/28 dark:border-[var(--cxa-amber-text)]/38',
    tapeClass: 'bg-[var(--cxa-indigo)]/55 dark:bg-[var(--cxa-indigo)]/65',
    accentText: 'text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)]',
    icon: AlertTriangle,
    placeholder: 'صف التحدي أو نقطة الاحتكاك التي واجهتها لتعالجها الإدارة...',
  },
};

export function StickyNotesBoardPage() {
  const { db, activeMember, addStickyNote, updateStickyNote, deleteStickyNote } = useLammah();

  const [filterType, setFilterType] = useState<'all' | StickyNoteType>('all');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<StickyNote | null>(null);

  const [noteType, setNoteType] = useState<StickyNoteType>('suggest');
  const [topic, setTopic] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');

  // Privacy by default: member only sees their own sticky notes
  const myNotes = db.stickyNotes.filter((n) => n.memberId === activeMember.id);
  const visibleNotes =
    filterType === 'all' ? myNotes : myNotes.filter((n) => n.type === filterType);

  const openNewComposer = (presetType: StickyNoteType = 'suggest') => {
    setEditingNote(null);
    setNoteType(presetType);
    setTopic('');
    setContent('');
    setFormError('');
    setComposerOpen(true);
  };

  const openEditComposer = (note: StickyNote) => {
    setEditingNote(note);
    setNoteType(note.type);
    setTopic(note.topic);
    setContent(note.content);
    setFormError('');
    setComposerOpen(true);
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || content.trim().length < 5) {
      setFormError('يرجى كتابة ملاحظة واضحة (5 أحرف على الأقل).');
      return;
    }

    if (editingNote) {
      updateStickyNote(editingNote.id, noteType, topic, content);
    } else {
      addStickyNote(noteType, topic, content);
    }
    setComposerOpen(false);
    setEditingNote(null);
    setTopic('');
    setContent('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-lavender)]">
            مساحة تعبير خاصة ومباشرة مع إدارة الجمعية
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-0.5">
            مساحة أفكاري | الملاحظات اللاصقة
          </h2>
          <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1 flex items-center gap-1.5 flex-wrap">
            <Lock className="w-3.5 h-3.5 text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] shrink-0" />
            <span>
              مساحة تشبه ورق الأفكار الحقيقي؛ اسحب الدبوس لترتيب أوراقك على الكمبيوتر، وانقر مرتين لتعديلها.
            </span>
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => openNewComposer('suggest')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold shadow-sm shadow-[var(--cxa-indigo)]/25 transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة ملاحظة جديدة</span>
        </motion.button>
      </div>

      {/* Studio Whiteboard Frame with Integrated Toolbar */}
      <section
        aria-label="مساحة بطاقات الملاحظات"
        className="lammah-card rounded-[var(--cxa-radius-lg)] overflow-hidden"
      >
        {/* Integrated Board Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="تصفية ملاحظاتك حسب النوع"
            className="flex items-center gap-1 p-1 bg-[var(--cxa-mist)]/45 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/15 rounded-[var(--cxa-radius-sm)] w-fit max-w-full overflow-x-auto"
          >
            {(
              [
                { id: 'all', label: `الكل (${myNotes.length})` },
                {
                  id: 'liked',
                  label: `أعجبني (${myNotes.filter((n) => n.type === 'liked').length})`,
                },
                {
                  id: 'suggest',
                  label: `أقترح (${myNotes.filter((n) => n.type === 'suggest').length})`,
                },
                {
                  id: 'issue',
                  label: `مشكلة (${myNotes.filter((n) => n.type === 'issue').length})`,
                },
              ] as const
            ).map((tab) => {
              const active = filterType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`relative px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]'
                      : 'text-[var(--cxa-ink-text)] dark:text-[var(--cxa-slate)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sticky-filter-pill"
                      transition={LAMMAH_SPRING}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[var(--cxa-ink)] shadow-sm border border-[var(--cxa-ink-text)]/8 dark:border-[var(--cxa-gold)]/12"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(['liked', 'suggest', 'issue'] as StickyNoteType[]).map((t) => {
              const meta = NOTE_META[t];
              const Icon = meta.icon;
              return (
                <motion.button
                  key={t}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => openNewComposer(t)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${meta.cardClass} ${meta.accentText} hover:brightness-95 dark:hover:brightness-110`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>+ {meta.label}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Dotted Canvas Area */}
        <div className="lammah-paper-board min-h-[400px] p-5 sm:p-8 overflow-hidden">
          {visibleNotes.length === 0 ? (
            <div className="h-[320px] flex flex-col items-center justify-center text-center">
              <p className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]">
                لوحتك جاهزة لأول بطاقة ملاحظة
              </p>
              <p className="text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-slate)] mt-1 max-w-md">
                أضف ما أعجبك في فعاليات الجمعية، أو اقترح موضوعًا جديدًا، أو بلّغ عن أي نقطة احتكاك
                بسرعة.
              </p>
              <button
                type="button"
                onClick={() => openNewComposer('suggest')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>أضف أول ملاحظة</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {visibleNotes.map((note, index) => (
                  <StickyPaper
                    key={note.id}
                    note={note}
                    memberId={activeMember.id}
                    index={index}
                    onEdit={() => openEditComposer(note)}
                    onDelete={() => deleteStickyNote(note.id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* Sticky Note Composer / Editor Modal */}
      <AnimatePresence>
        {composerOpen && (
          <motion.div
            key="sticky-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sticky-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--cxa-ink)]/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: LAMMAH_EASE }}
              className="bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 rounded-[var(--cxa-radius-lg)] w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 flex items-center justify-between">
                <h3
                  id="sticky-modal-title"
                  className="text-base font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]"
                >
                  {editingNote ? 'تعديل بطاقة الملاحظة' : 'إضافة ملاحظة جديدة'}
                </h3>
                
              </div>

              <form onSubmit={handleSaveNote} className="p-6 space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-2">
                    نوع الملاحظة
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['liked', 'suggest', 'issue'] as StickyNoteType[]).map((t) => {
                      const meta = NOTE_META[t];
                      const Icon = meta.icon;
                      const active = noteType === t;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setNoteType(t)}
                          aria-pressed={active}
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-[var(--cxa-radius-sm)] border text-xs font-semibold transition-all ${
                            active
                              ? `${meta.cardClass} ${meta.accentText} ring-2 ring-[var(--cxa-indigo)]/30 dark:ring-[var(--cxa-indigo)]/35`
                              : 'bg-white dark:bg-[var(--cxa-ink)] border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:bg-[var(--cxa-mist)]/35 dark:hover:bg-[var(--cxa-ink)]'
                          }`}
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{meta.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="sticky-topic-input"
                    className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1.5"
                  >
                    الموضوع أو الفعالية المرتبطة
                  </label>
                  <input
                    id="sticky-topic-input"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="مثال: الورش التطبيقية، التواصل المهني، تجربة البوابة..."
                    className="w-full rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-white dark:bg-[var(--cxa-ink)] px-3.5 py-2 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] placeholder:text-[var(--cxa-slate)] dark:placeholder:text-[var(--cxa-slate)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sticky-content-input"
                    className="block text-xs font-semibold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mb-1.5"
                  >
                    نص الملاحظة
                  </label>
                  <textarea
                    id="sticky-content-input"
                    rows={4}
                    value={content}
                    onChange={(e) => {
                      setFormError('');
                      setContent(e.target.value);
                    }}
                    placeholder={NOTE_META[noteType].placeholder}
                    className={`w-full rounded-[var(--cxa-radius-sm)] border px-3.5 py-3 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] placeholder:text-[var(--cxa-slate)] dark:placeholder:text-[var(--cxa-slate)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)] ${NOTE_META[noteType].cardClass}`}
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="text-xs text-[var(--cxa-error-text)] dark:text-[var(--cxa-amber-text)] bg-[var(--cxa-surface)] dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/30 rounded-lg px-3 py-2"
                  >
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>تُحفظ بشكل خاص للإدارة</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setComposerOpen(false)}
                      className="px-4 py-2 text-sm font-medium text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)]"
                    >
                      إلغاء
                    </button>
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.97 }}
                      className="px-5 py-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] hover:bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold transition-colors"
                    >
                      {editingNote ? 'حفظ التعديل' : 'تثبيت على اللوحة'}
                    </motion.button>
                  </div>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
