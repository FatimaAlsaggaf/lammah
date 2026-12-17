import { displayDate, displayDateTime } from '../../services/displayDate';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Compass,
  Lightbulb,
  MapPin,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Wrench,
  ExternalLink,
  Mail,
  Award,
  CreditCard,
  Presentation,
  XCircle,
} from 'lucide-react';
import { useLammah } from '../../context/LammahContext';
import { sendAgentChatMessage } from '../../services/agentClient';
import { ContributionForm } from '../../components/ContributionPanels';
import { contributionIntent, submitContribution } from '../../services/contributions';
import { parseAgentReply } from '../../services/agentReply';
import { OFFICIAL_MEMBERSHIP_SOURCE } from '../../services/associationKnowledge';
import type { AgentChatMessage } from '../../types/domain';
import {
  BrandLight,
  LAMMAH_EASE,
  LammahOrb,
  ThinkingSkeleton,
} from '../../components/motion/LammahMotion';

interface ScenarioCard {
  id: string;
  title: string;
  subtitle: string;
  prompt: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

const SCENARIO_CARDS: ScenarioCard[] = [
 {id:'membership',title:'وش الفرق بين منتسب وسفير؟',subtitle:'تعرّف على المزايا والرسوم',prompt:'وش الفرق بين منتسب وسفير؟',icon:CreditCard,accentClass:'bg-[var(--cxa-mist)] text-[var(--cxa-indigo)]'},
 {id:'recommend-goals',title:'وش الفرص اللي تناسبني؟',subtitle:'ترشيحات حسب أهدافك واهتماماتك',prompt:'وش الفرص اللي تناسبني؟',icon:Compass,accentClass:'bg-[var(--cxa-mist)] text-[var(--cxa-indigo)]'},
 {id:'contribute',title:'أبغى أساهم بخبرتي',subtitle:'قدّم ورشة أو مبادرة للجمعية',prompt:'أبغى أساهم بخبرتي',icon:Presentation,accentClass:'bg-[var(--cxa-mist)] text-[var(--cxa-indigo)]'},
 {id:'propose-ai',title:'أقترح ورشة جديدة',subtitle:'شارك اهتمامك بالذكاء الاصطناعي',prompt:'أرغب في تعلم تطبيقات الذكاء الاصطناعي في تجربة العميل، هل توجد ورشة مناسبة؟ وإذا لم توجد اقترحها للإدارة.',icon:Lightbulb,accentClass:'bg-[var(--cxa-mist)] text-[var(--cxa-indigo)]'},
];

function renderFormattedText(text: string): React.ReactNode {
  const cleaned = text.replace(/(^|\n)\s*\*\s+/g, '$1• ');
  const parts = cleaned.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="not-italic text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)]">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function AgentReply({content}:{content:string}){
 const p=parseAgentReply(content);
 const actions=[...(p.membership?[{label:'استكشف العضويات',href:OFFICIAL_MEMBERSHIP_SOURCE,Icon:ExternalLink}]:p.site?[{label:'موقع الجمعية',href:'https://cxa.sa/',Icon:ExternalLink}]:[]),...(p.contact?[{label:'تواصل مع الجمعية',href:'mailto:pr@cxa.sa',Icon:Mail}]:[])];
 return <div className="space-y-2.5 whitespace-normal">{p.text.split(/\n/).filter(s=>s.trim()).map((line,i)=>line.startsWith('• ')?<div key={i} className="flex gap-2 items-start"><span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--cxa-indigo)]"/><p className="min-w-0 leading-7">{renderFormattedText(line.slice(2))}</p></div>:<p key={i} className="leading-7">{renderFormattedText(line.replace(/^#{1,4}\s+/,''))}</p>)}
 {actions.length>0&&<div className="flex flex-wrap gap-2 border-t border-[var(--cxa-line)] pt-3">{actions.map(({href,label,Icon})=><a key={href} href={href} target={href.startsWith('https:')?'_blank':undefined} rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-[var(--cxa-line)] bg-white px-3 py-2 text-xs font-semibold text-[var(--cxa-indigo)] hover:bg-[var(--cxa-mist)]"><Icon className="h-4 w-4"/>{label}</a>)}</div>}</div>
}
export function AgentChatPage() {
  const {
    db,
    role,
    activeMember,
    chatMessages,
    setChatMessages,
    pendingAgentPrompt,
    setPendingAgentPrompt,
    commitDb,
    registerOpportunity,
    openOpportunityById,
    setRole,
    setAdminRoute,
  } = useLammah();

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedToolsByMsg, setExpandedToolsByMsg] = useState<Record<string, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const firstName = activeMember.fullName.split(' ')[0] ?? activeMember.fullName;

  const isWelcomeCanvas = chatMessages.length <= 1 && !loading;

  useEffect(() => {
    if (!isWelcomeCanvas) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, loading, isWelcomeCanvas]);

  const toggleToolsTrace = (msgId: string) => {
    setExpandedToolsByMsg((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  const handleSend = useCallback(
    async (promptText?: string) => {
      const text = (promptText ?? input).trim();
      if (!text || loading) return;

      setErrorMsg(null);
      setInput('');

      const userMessage: AgentChatMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
      };

      const nextHistory = [...chatMessages, userMessage];
      setChatMessages(nextHistory);
      const contribution=role==='member'?contributionIntent(text):null;
      if(contribution){
        setChatMessages(prev=>[...prev,{id:'contribution-'+crypto.randomUUID(),role:'assistant',content:'يسعدني مساعدتك في مشاركة خبرتك مع الجمعية. جهّز تفاصيل مساهمتك، ثم راجعها وأكّد الإرسال للإدارة.',timestamp:new Date().toISOString(),contributionDraft:contribution,contributionMemberId:activeMember.id}]);
        return;
      }
      setLoading(true);

      try {
        const response = await sendAgentChatMessage({
          db,
          activeMemberId: activeMember.id,
          actorRole: role,
          history: chatMessages.map((m) => ({ role: m.role, content: m.content })),
          message: text,
        });

        commitDb(response.updatedDb);

        const assistantMessage: AgentChatMessage = {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          timestamp: new Date().toISOString(),
          executedTools: response.executedTools,
          recommendedOpportunityIds: response.recommendedOpportunityIds,
          pendingAction: response.pendingAction,
          pendingActionStatus: response.pendingAction ? 'pending' : undefined,
        };

        setChatMessages((prev) => [...prev, assistantMessage]);
      } catch (err) {
        // Keep the question ready for a real retry; don't leave an unanswered duplicate in history.
        setInput(text);
        setChatMessages((prev) => prev.filter((message) => message.id !== userMessage.id));
        setErrorMsg(
          err instanceof Error
            ? err.message
            : 'تعذر التواصل مع وكيل لمّاح الذكي حاليًا. يرجى المحاولة مجددًا.'
        );
      } finally {
        setLoading(false);
      }
    },
    [activeMember.id, chatMessages, commitDb, db, input, loading, role, setChatMessages]
  );

  useEffect(() => {
    if (pendingAgentPrompt && !loading) {
      const promptToRun = pendingAgentPrompt;
      setPendingAgentPrompt(null);
      void handleSend(promptToRun);
    }
  }, [pendingAgentPrompt, loading, setPendingAgentPrompt, handleSend]);

  const handleConfirmPendingAction = (messageId: string, opportunityId: string) => {
    const res = registerOpportunity(opportunityId, 'agent_confirmed');
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, pendingActionStatus: res.created ? 'confirmed' : 'cancelled' } : m
      )
    );
    const followUp: AgentChatMessage = {
      id: `sys-${Date.now()}`,
      role: 'assistant',
      content: res.created
        ? `تم تنفيذ تسجيلك في العرض بنجاح بعد موافقتك! ${res.message}`
        : res.message,
      timestamp: new Date().toISOString(),
    };
    setChatMessages((prev) => [...prev, followUp]);
  };

  const handleCancelPendingAction = (messageId: string) => {
    setChatMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, pendingActionStatus: 'cancelled' } : m
      )
    );
  };

  const handleResetChatView = () => {
    setErrorMsg(null);
    setChatMessages((prev) => (prev.length > 0 ? [prev[0]] : prev));
  };

  const recentProposalCreated = chatMessages.some((m) =>
    m.executedTools?.some((t) => t.name === 'createInitiativeProposal')
  );

  // ── SIGNATURE WELCOME CANVAS ─────────────────────────
  if (isWelcomeCanvas) {
    return (
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: LAMMAH_EASE }}
        className="lammah-card rounded-[var(--cxa-radius-lg)] relative overflow-hidden min-h-[640px] flex flex-col justify-between p-6 sm:p-10"
      >
        <BrandLight light className="dark:opacity-25" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[260px] rounded-full bg-gradient-to-b from-[var(--cxa-mist)]/50 via-[var(--cxa-indigo)]/8 to-transparent dark:from-[var(--cxa-indigo)]/20 dark:via-[var(--cxa-indigo)]/10 blur-3xl"
        />

        {/* Top Meta Bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">
          <span className="font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]">
            وكيل لمّاح
          </span>

        </div>

        {/* Centerpiece Greeting + 2×2 Interactive Scenario Cards */}
        <div className="relative max-w-3xl mx-auto w-full my-8 space-y-8">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <LammahOrb state="idle" size="xl" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] tracking-tight text-balance">
                كيف أساعدك في رحلتك اليوم، {firstName}؟
              </h2>
              <p className="text-sm sm:text-base text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] max-w-xl mx-auto leading-relaxed">
                اسألني عن عضويتك أو الفرص المناسبة لأهدافك.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {SCENARIO_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.985 }}
                  disabled={loading}
                  onClick={() => handleSend(card.prompt)}
                  className="text-right p-4 sm:p-5 rounded-[var(--cxa-radius-md)] bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 hover:border-[var(--cxa-indigo)] dark:hover:border-[var(--cxa-indigo)] hover:shadow-md transition-all flex items-start gap-3.5 group"
                >
                  <div
                    className={`w-10 h-10 rounded-[var(--cxa-radius-sm)] flex items-center justify-center shrink-0 ${card.accentClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] group-hover:text-[var(--cxa-indigo)] dark:group-hover:text-[var(--cxa-indigo)] transition-colors leading-snug">
                      {card.title}
                    </p>
                    <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] mt-1 leading-relaxed">
                      {card.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">{['كم نقاطي؟','متى تنتهي عضويتي؟','كيف أقيم فعالية حضرتها؟','كيف أتواصل مع الجمعية؟'].map(q=><button key={q} type="button" disabled={loading} onClick={()=>handleSend(q)} className="min-h-9 rounded-full border border-[var(--cxa-line)] bg-white px-3 text-xs text-[var(--cxa-indigo)] hover:bg-[var(--cxa-mist)]">{q}</button>)}</div>
        </div>

        {/* Sleek Floating Prompt Composer + Governance Footnote */}
        <div className="relative max-w-3xl mx-auto w-full space-y-3">
          {errorMsg && (
            <div
              role="alert"
              className="p-3.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-mist)]/70 dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/40 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-xs flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-[var(--cxa-amber-text)] shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2 rounded-[var(--cxa-radius-md)] bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 shadow-lg shadow-[var(--cxa-ink-text)]/5 focus-within:border-[var(--cxa-indigo)] dark:focus-within:border-[var(--cxa-indigo)] transition-colors flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              aria-label="اكتب رسالتك لوكيل لمّاح"
              placeholder="اكتب هدفك أو اسأل لمّاح عن أي فعالية أو مبادرة جديدة..."
              className="flex-1 bg-transparent px-3.5 py-2.5 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] placeholder:text-[var(--cxa-slate)] dark:placeholder:text-[var(--cxa-slate)] focus:outline-none min-w-0"
            />
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              disabled={loading || !input.trim()}
              aria-label="إرسال الرسالة"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold hover:bg-[var(--cxa-indigo)] disabled:opacity-45 shadow-sm transition-all whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>إرسال</span>
            </motion.button>
          </form>

          <p className="text-[11px] text-center text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)]">
            أنت من يقرر: لا تسجيل دون موافقتك.
          </p>
        </div>
      </motion.section>
    );
  }

  // ── ACTIVE CONVERSATION STUDIO WORKSPACE ──────────────────────────────────────────────
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Conversational Stream */}
      <section className="lg:col-span-12 lammah-card rounded-[var(--cxa-radius-lg)] flex flex-col min-h-[620px] max-h-[80vh] overflow-hidden">
        {/* Refined Header Bar */}
        <div className="px-5 py-3.5 border-b border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 bg-[var(--cxa-mist)]/35 dark:bg-[var(--cxa-ink)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <LammahOrb state={loading ? 'thinking' : 'idle'} size="sm" />
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] truncate">
                وكيل لمّاح الذكي
              </h2>
              <p className="text-[11px] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] truncate">
                {loading
                  ? 'يبحث لمّاح عن الأنسب لك…'
                  : 'جاهز أساعدك في خطوتك القادمة'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {recentProposalCreated && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => {
                  setRole('admin');
                  setAdminRoute('proposals');
                }}
                className="px-3 py-1.5 rounded-lg bg-[var(--cxa-mist)] dark:bg-[var(--cxa-indigo)]/20 text-[var(--cxa-amber-text)] text-xs font-semibold hover:opacity-85 inline-flex items-center gap-1 whitespace-nowrap transition-opacity"
              >
                <span>معاينة المقترح في الإدارة</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </motion.button>
            )}
            <button
              type="button"
              onClick={handleResetChatView}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] text-xs font-medium hover:text-[var(--cxa-ink-text)] dark:hover:text-[var(--cxa-white)] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">محادثة جديدة</span>
            </button>
          </div>
        </div>

        {/* Message Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <AnimatePresence initial={false}>
            {chatMessages.map((msg) => {
              const isUser = msg.role === 'user';
              const recommendedOpps = (msg.recommendedOpportunityIds ?? [])
                .map((id) => db.opportunities.find((o) => o.id === id))
                .filter((o): o is NonNullable<typeof o> => Boolean(o))
                .slice(0, 3);
              const isToolsExpanded = Boolean(expandedToolsByMsg[msg.id]);

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: LAMMAH_EASE }}
                  className={`flex flex-col ${isUser ? 'items-start' : 'items-end'}`}
                >
                  <span className="text-[11px] font-medium text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] mb-1.5 px-1">
                    {isUser ? activeMember.fullName : 'لمّاح'}
                  </span>
                  <div
                    className={`max-w-[94%] sm:max-w-[84%] rounded-[var(--cxa-radius-md)] px-4 sm:px-5 py-3.5 text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? 'bg-[var(--cxa-indigo)] text-[var(--cxa-white)] shadow-sm'
                        : 'bg-[var(--cxa-mist)]/35 dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)]'
                    }`}
                  >
                    {isUser?msg.content:<AgentReply content={msg.content}/>}
                    {!isUser&&msg.contributionDraft&&msg.contributionMemberId===activeMember.id&&(msg.contributionRequestId?<p className="mt-3 text-xs font-semibold text-[var(--cxa-indigo)]">تم رفع المساهمة للمراجعة. تابع حالتها من مساهماتي في صفحة الفرص.</p>:msg.contributionCancelled?<p className="mt-3 text-xs">أُلغي الطلب.</p>:<ContributionForm draft={msg.contributionDraft} onCancel={()=>setChatMessages(prev=>prev.map(m=>m.id===msg.id?{...m,contributionCancelled:true}:m))} onSubmit={draft=>{commitDb(submitContribution(db,activeMember.id,draft,msg.id));setChatMessages(prev=>prev.map(m=>m.id===msg.id?{...m,contributionRequestId:msg.id}:m))}}/>)}

                    {/* Interactive In-Chat Opportunity Recommendation Cards */}
                    {!isUser && recommendedOpps.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 space-y-2.5">
                        <p className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 shrink-0 text-[var(--cxa-amber-text)]" />
                          <span>فرص تناسبك</span>
                        </p>
                        <div className="space-y-2.5">
                          {recommendedOpps.map((opp) => {
                            const isReg = db.registrations.some(
                              (r) =>
                                r.memberId === activeMember.id &&
                                r.opportunityId === opp.id &&
                                r.status === 'registered'
                            );
                            return (
                              <div
                                key={`${msg.id}-rec-${opp.id}`}
                                className="rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-[11px] text-[var(--cxa-slate)] dark:text-[var(--cxa-lavender)]">
                                    <span className="font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]">
                                      {opp.category}
                                    </span>{' '}
                                    · <span className="tabular-nums">{displayDate(opp.date)}</span> ·{' '}
                                    {opp.attendanceMode}
                                  </p>
                                  <p className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-0.5 truncate">
                                    {opp.title}
                                  </p>
                                  <p className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-slate)] mt-0.5 truncate">
                                    {opp.location}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openOpportunityById(opp.id)}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-xs font-medium hover:bg-[var(--cxa-mist)]/55 dark:hover:bg-[var(--cxa-ink)] transition-colors whitespace-nowrap"
                                  >
                                    عرض التفاصيل
                                  </button>
                                  {!isReg ? (
                                    <button
                                      type="button"
                                      disabled={loading}
                                      onClick={() =>
                                        handleSend(
                                          `جهّز لي طلب التسجيل في "${opp.title}" بعد موافقتي.`
                                        )
                                      }
                                      className="px-3 py-1.5 rounded-lg bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs font-semibold hover:bg-[var(--cxa-indigo)] disabled:opacity-50 transition-colors whitespace-nowrap"
                                    >
                                      تجهيز التسجيل
                                    </button>
                                  ) : (
                                    <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                      مسجّل
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Explicit Consent Action Card */}
                    {!isUser && msg.pendingAction && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] border border-[var(--cxa-indigo)]/30 dark:border-[var(--cxa-indigo)]/40 space-y-3 shadow-sm"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-[var(--cxa-mist)] dark:bg-[var(--cxa-indigo)]/25 text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)] flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[var(--cxa-indigo)] dark:text-[var(--cxa-indigo)]">
                              تأكيد التسجيل
                            </p>
                            <h4 className="text-sm font-bold text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] mt-0.5">
                              {msg.pendingAction.opportunityTitle}
                            </h4>
                          </div>
                        </div>
                        <div className="text-xs text-[var(--cxa-ink-text)] dark:text-[var(--cxa-lavender)] space-y-1">
                          <p className="flex items-center gap-1.5 tabular-nums">
                            <CalendarDays className="w-3.5 h-3.5 text-[var(--cxa-slate)]" />
                            <span>{msg.pendingAction.opportunityDate}</span>
                            <span>·</span>
                            <span>{msg.pendingAction.attendanceMode}</span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[var(--cxa-slate)]" />
                            <span>{msg.pendingAction.opportunityLocation}</span>
                          </p>
                        </div>

                        {msg.pendingActionStatus === 'pending' && <p className="text-xs text-[var(--cxa-slate)]">لا يمثل هذا الطلب حجزًا رسميًا.</p>}
                        {msg.pendingActionStatus === 'pending' && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.97 }}
                              onClick={() =>
                                handleConfirmPendingAction(
                                  msg.id,
                                  msg.pendingAction!.opportunityId
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-xs font-semibold hover:bg-[var(--cxa-indigo)] transition-colors"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>تأكيد التسجيل</span>
                            </motion.button>
                            <button
                              type="button"
                              onClick={() => handleCancelPendingAction(msg.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/15 dark:border-[var(--cxa-gold)]/18 bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-xs font-medium hover:bg-[var(--cxa-mist)]/40 dark:hover:bg-[var(--cxa-ink)]"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>إلغاء الطلب</span>
                            </button>
                          </div>
                        )}

                        {msg.pendingActionStatus === 'confirmed' && (
                          <motion.p
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 pt-1"
                          >
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>تم التسجيل.</span>
                          </motion.p>
                        )}

                        {msg.pendingActionStatus === 'cancelled' && (
                          <p className="text-xs text-[var(--cxa-slate)] dark:text-[var(--cxa-slate)] pt-1">
                            تم إلغاء الطلب بناءً على رغبتك ولم يتم التسجيل.
                          </p>
                        )}
                      </motion.div>
                    )}


                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-end justify-end"
            >
              <ThinkingSkeleton label="لمّاح يفكر…" />
            </motion.div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-4 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-mist)]/70 dark:bg-[var(--cxa-indigo)]/15 border border-[var(--cxa-amber-text)]/40 text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 text-[var(--cxa-amber-text)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">تعذر إكمال الطلب</p>
                <p className="text-xs mt-1 leading-relaxed">{errorMsg}</p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Composer Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3.5 sm:p-4 border-t border-[var(--cxa-ink-text)]/10 dark:border-[var(--cxa-gold)]/12 bg-[var(--cxa-white)] dark:bg-[var(--cxa-ink)] flex items-center gap-2.5"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            aria-label="اكتب رسالتك لوكيل لمّاح"
            placeholder="اكتب متابعتك أو اطلب من لمّاح تنفيذ خطوة أخرى..."
            className="flex-1 rounded-[var(--cxa-radius-sm)] border border-[var(--cxa-ink-text)]/12 dark:border-[var(--cxa-gold)]/15 bg-[var(--cxa-paper)] dark:bg-[var(--cxa-ink)] px-4 py-2.5 text-sm text-[var(--cxa-ink-text)] dark:text-[var(--cxa-white)] placeholder:text-[var(--cxa-slate)] dark:placeholder:text-[var(--cxa-slate)] focus:outline-none focus:ring-2 focus:ring-[var(--cxa-indigo)] dark:focus:ring-[var(--cxa-indigo)] disabled:opacity-60 min-w-0"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.96 }}
            disabled={loading || !input.trim()}
            aria-label="إرسال الرسالة"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[var(--cxa-radius-sm)] bg-[var(--cxa-indigo)] text-[var(--cxa-white)] text-sm font-semibold hover:bg-[var(--cxa-indigo)] disabled:opacity-50 shadow-sm transition-all whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">إرسال</span>
          </motion.button>
        </form>
      </section>


    </div>
  );
}
