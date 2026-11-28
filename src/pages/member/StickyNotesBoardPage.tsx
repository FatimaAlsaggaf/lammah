import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Edit3,
  Heart,
  Lightbulb,
  Lock,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import type { StickyNote, StickyNoteType } from '../../types/domain';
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
      'bg-[#F0F7FF] dark:bg-[#1D2835] border-[#007BFF]/25 dark:border-[#007BFF]/35',
    tapeClass: 'bg-[#007BFF]/45 dark:bg-[#007BFF]/55',
    accentText: 'text-[#144CA8] dark:text-[#66B2FF]',
    icon: Heart,
    placeholder: 'شاركنا تجربة أو ورشة أو خدمة أعجبتك في الجمعية...',
  },
  suggest: {
    label: 'أقترح',
    cardClass:
      'bg-[#FFF4EA] dark:bg-[#2B241E] border-[#E8C9AD] dark:border-[#FFE6D0]/22',
    tapeClass: 'bg-[#2038E2]/45 dark:bg-[#2038E2]/60',
    accentText: 'text-[#2038E2] dark:text-[#FFE6D0]',
    icon: Lightbulb,
    placeholder: 'ما الفكرة أو الورشة أو التحسين الذي تقترحه للجمعية؟',
  },
  issue: {
    label: 'واجهتني مشكلة',
    cardClass:
      'bg-[#FFF1EA] dark:bg-[#2D201A] border-[#FF5A00]/28 dark:border-[#FF5A00]/38',
    tapeClass: 'bg-[#FF5A00]/55 dark:bg-[#FF5A00]/65',
    accentText: 'text-[#C24100] dark:text-[#FF8A4C]',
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
          <p className="text-xs font-semibold text-[#2038E2] dark:text-[#66B2FF]">
            مساحة تعبير خاصة ومباشرة مع إدارة الجمعية
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1A1A1A] dark:text-[#FFFAF5] mt-0.5">
            لوحة الملاحظات التفاعلية (Sticky Notes)
          </h2>
          <p className="text-sm text-[#524B44] dark:text-[#D8CFC6] mt-1 flex items-center gap-1.5 flex-wrap">
            <Lock className="w-3.5 h-3.5 text-[#787067] dark:text-[#9E958C] shrink-0" />
            <span>
              خصوصية افتراضية: ملاحظاتك خاصة بينك وبين الإدارة فقط، ولا تظهر لبقية الأعضاء.
            </span>
          </p>
        </div>

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => openNewComposer('suggest')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-sm font-semibold shadow-sm shadow-[#2038E2]/25 transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة ملاحظة جديدة</span>
        </motion.button>
      </div>

      {/* Studio Whiteboard Frame with Integrated Toolbar */}
      <section
        aria-label="مساحة بطاقات الملاحظات"
        className="lammah-card rounded-[26px] overflow-hidden"
      >
        {/* Integrated Board Toolbar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 bg-[#FFFDF9] dark:bg-[#1E1E1E] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div
            role="group"
            aria-label="تصفية ملاحظاتك حسب النوع"
            className="flex items-center gap-1 p-1 bg-[#FFE6D0]/45 dark:bg-[#2B2B2B] border border-[#1A1A1A]/10 dark:border-[#FFE6D0]/15 rounded-xl w-fit max-w-full overflow-x-auto"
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
                      ? 'text-[#1A1A1A] dark:text-[#FFFAF5]'
                      : 'text-[#524B44] dark:text-[#9E958C] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sticky-filter-pill"
                      transition={LAMMAH_SPRING}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-[#232323] shadow-sm border border-[#1A1A1A]/8 dark:border-[#FFE6D0]/12"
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
        <div className="whiteboard-canvas min-h-[400px] p-5 sm:p-8 overflow-hidden">
          {visibleNotes.length === 0 ? (
            <div className="h-[320px] flex flex-col items-center justify-center text-center">
              <p className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]">
                لوحتك جاهزة لأول بطاقة ملاحظة
              </p>
              <p className="text-sm text-[#524B44] dark:text-[#9E958C] mt-1 max-w-md">
                أضف ما أعجبك في فعاليات الجمعية، أو اقترح موضوعًا جديدًا، أو بلّغ عن أي نقطة احتكاك
                بسرعة.
              </p>
              <button
                type="button"
                onClick={() => openNewComposer('suggest')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-sm font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>أضف أول Sticky Note</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {visibleNotes.map((note, index) => {
                  const meta = NOTE_META[note.type];
                  const Icon = meta.icon;
                  const initialTilt = index % 3 === 0 ? -0.8 : index % 3 === 1 ? 0.7 : 0;

                  return (
                    <motion.article
                      key={note.id}
                      layout
                      initial={{ opacity: 0, scale: 0.92, y: 12, rotate: initialTilt }}
                      animate={{ opacity: 1, scale: 1, y: 0, rotate: initialTilt }}
                      exit={{ opacity: 0, scale: 0.9, y: -8 }}
                      whileHover={{ y: -4, rotate: 0 }}
                      transition={LAMMAH_SPRING}
                      className={`${meta.cardClass} relative border rounded-2xl p-5 pt-6 shadow-sm hover:shadow-lg hover:shadow-[#1A1A1A]/10 flex flex-col justify-between min-h-[220px]`}
                    >
                      {/* Tactile Top Adhesive Tape Strip */}
                      <span
                        aria-hidden="true"
                        className={`absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-3.5 rounded-sm ${meta.tapeClass} backdrop-blur-xs shadow-xs`}
                      />

                      <div>
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12">
                          <div
                            className={`flex items-center gap-1.5 text-xs font-bold min-w-0 ${meta.accentText}`}
                          >
                            <Icon className="w-4 h-4 shrink-0" />
                            <span className="shrink-0">{meta.label}</span>
                            <span aria-hidden="true" className="opacity-40">
                              ·
                            </span>
                            <span className="font-medium opacity-90 truncate">{note.topic}</span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditComposer(note)}
                              aria-label={`تعديل ملاحظة ${note.topic}`}
                              className="p-1.5 rounded-lg text-[#524B44] dark:text-[#D8CFC6] hover:bg-[#1A1A1A]/5 dark:hover:bg-[#FFE6D0]/10 hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5] transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteStickyNote(note.id)}
                              aria-label={`حذف ملاحظة ${note.topic}`}
                              className="p-1.5 rounded-lg text-[#524B44] dark:text-[#D8CFC6] hover:bg-[#FF5A00]/15 hover:text-[#C24100] dark:hover:text-[#FF8A4C] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <p className="text-sm text-[#1A1A1A] dark:text-[#FFFAF5] mt-3.5 leading-relaxed whitespace-pre-line">
                          {note.content}
                        </p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-[#1A1A1A]/8 dark:border-[#FFE6D0]/12 flex items-center justify-between text-[11px] text-[#524B44] dark:text-[#D8CFC6]">
                        <span className="flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>خاصة للإدارة</span>
                        </span>
                        <span className="tabular-nums">
                          {new Date(note.updatedAt).toLocaleDateString('ar-SA', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </motion.article>
                  );
                })}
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
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1A1A1A]/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease: LAMMAH_EASE }}
              className="bg-[#FFFAF5] dark:bg-[#232323] border border-[#1A1A1A]/12 dark:border-[#FFE6D0]/15 rounded-[24px] w-full max-w-lg overflow-hidden shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-[#1A1A1A]/10 dark:border-[#FFE6D0]/12 flex items-center justify-between">
                <h3
                  id="sticky-modal-title"
                  className="text-base font-bold text-[#1A1A1A] dark:text-[#FFFAF5]"
                >
                  {editingNote ? 'تعديل بطاقة الملاحظة' : 'إضافة Sticky Note جديدة'}
                </h3>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  aria-label="إغلاق نافذة الملاحظة"
                  className="p-1.5 rounded-lg text-[#787067] dark:text-[#9E958C] hover:bg-[#FFE6D0]/50 dark:hover:bg-[#2B2B2B]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveNote} className="p-6 space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-[#524B44] dark:text-[#D8CFC6] mb-2">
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
                          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-semibold transition-all ${
                            active
                              ? `${meta.cardClass} ${meta.accentText} ring-2 ring-[#2038E2]/30 dark:ring-[#007BFF]/35`
                              : 'bg-white dark:bg-[#2B2B2B] border-[#1A1A1A]/12 dark:border-[#FFE6D0]/15 text-[#524B44] dark:text-[#D8CFC6] hover:bg-[#FFE6D0]/35 dark:hover:bg-[#323232]'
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
                    className="block text-xs font-semibold text-[#524B44] dark:text-[#D8CFC6] mb-1.5"
                  >
                    الموضوع أو الفعالية المرتبطة
                  </label>
                  <input
                    id="sticky-topic-input"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="مثال: الورش التطبيقية، التواصل المهني، تجربة البوابة..."
                    className="w-full rounded-xl border border-[#1A1A1A]/15 dark:border-[#FFE6D0]/18 bg-white dark:bg-[#2B2B2B] px-3.5 py-2 text-sm text-[#1A1A1A] dark:text-[#FFFAF5] placeholder:text-[#787067] dark:placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#2038E2] dark:focus:ring-[#007BFF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="sticky-content-input"
                    className="block text-xs font-semibold text-[#524B44] dark:text-[#D8CFC6] mb-1.5"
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
                    className={`w-full rounded-xl border px-3.5 py-3 text-sm text-[#1A1A1A] dark:text-[#FFFAF5] placeholder:text-[#787067] dark:placeholder:text-[#9E958C] focus:outline-none focus:ring-2 focus:ring-[#2038E2] dark:focus:ring-[#007BFF] ${NOTE_META[noteType].cardClass}`}
                  />
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="text-xs text-[#C24100] dark:text-[#FF8A4C] bg-[#FFF1EA] dark:bg-[#FF5A00]/15 border border-[#FF5A00]/30 rounded-lg px-3 py-2"
                  >
                    {formError}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-[#787067] dark:text-[#9E958C] flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" />
                    <span>تُحفظ بشكل خاص للإدارة</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setComposerOpen(false)}
                      className="px-4 py-2 text-sm font-medium text-[#524B44] dark:text-[#D8CFC6] hover:text-[#1A1A1A] dark:hover:text-[#FFFAF5]"
                    >
                      إلغاء
                    </button>
                    <motion.button
                      type="submit"
                      whileTap={{ scale: 0.97 }}
                      className="px-5 py-2 rounded-xl bg-[#2038E2] hover:bg-[#192EC2] text-[#FFFAF5] text-sm font-semibold transition-colors"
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
