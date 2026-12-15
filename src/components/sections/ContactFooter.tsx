'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Github,
  Linkedin,
  Mail,
  Copy,
  Check,
  ArrowUp,
  MapPin,
  Terminal,
  Send,
  Sparkles,
  Coffee,
  AlertTriangle,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';

const WEB3FORMS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY || 'df698606-ddd1-4667-8b28-505c29637781';

const TOPIC_OPTIONS = [
  'Collaboration / Indie Build',
  'Freelance / Consulting',
  'Product Feedback',
  'Say Hello',
] as const;

type TopicOption = (typeof TOPIC_OPTIONS)[number];
type TerminalStatus = 'idle' | 'submitting' | 'success' | 'error';

export default function ContactFooter() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState<TopicOption>('Collaboration / Indie Build');
  const [message, setMessage] = useState('');
  const [botcheck, setBotcheck] = useState(false);

  const [status, setStatus] = useState<TerminalStatus>('idle');
  const [transmitStep, setTransmitStep] = useState<1 | 2>(1);
  const [errorDetail, setErrorDetail] = useState('');
  const [receiptMeta, setReceiptMeta] = useState<{ ticketId: string; istTime: string } | null>(null);
  const stepTimerRef = useRef<number | null>(null);

  const email = 'vijithagent@gmail.com';

  useEffect(() => {
    return () => {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    };
  }, []);

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildMailtoHref = () => {
    const cleanName = name.trim() || 'Visitor';
    const cleanTopic = topic;
    const subject = `[vijithvenganoor.github.io] ${cleanTopic} — from ${cleanName}`;
    const bodyLines = [
      message.trim(),
      '',
      '---',
      `From: ${cleanName}`,
      senderEmail.trim() ? `Reply-To: ${senderEmail.trim()}` : '',
      `Topic: ${cleanTopic}`,
    ].filter(Boolean);
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      bodyLines.join('\n')
    )}`;
  };

  const handleResetTerminal = () => {
    setStatus('idle');
    setErrorDetail('');
    setTransmitStep(1);
  };

  const handleMessageSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Abort silently if honeypot checkbox was triggered by a spam bot
    if (botcheck) {
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = senderEmail.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || trimmedMessage.length < 10) {
      setErrorDetail('Please provide your name, a valid email, and at least 10 characters.');
      setStatus('error');
      return;
    }

    setErrorDetail('');
    setTransmitStep(1);
    setStatus('submitting');

    if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
    stepTimerRef.current = window.setTimeout(() => {
      setTransmitStep(2);
    }, 280);

    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `[vijithvenganoor.github.io] ${topic} — from ${trimmedName}`,
          from_name: 'Vijith Portfolio Terminal',
          name: trimmedName,
          email: trimmedEmail,
          topic,
          message: trimmedMessage,
          botcheck: false,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !data?.success) {
        throw new Error(data?.message || `HTTP ${response.status}`);
      }

      if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      const istTime = new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      setReceiptMeta({
        ticketId: `#VJ-${randomDigits}`,
        istTime,
      });
      setName('');
      setSenderEmail('');
      setTopic('Collaboration / Indie Build');
      setMessage('');
      setStatus('success');
    } catch (err) {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current);
      const reason = err instanceof Error ? err.message : 'Unable to reach api.web3forms.com';
      setErrorDetail(reason);
      setStatus('error');
    }
  };

  const isSubmitting = status === 'submitting';

  return (
    <footer
      id="contact"
      className="pt-16 md:pt-24 pb-12 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto relative z-20 overflow-hidden"
    >
      {/* Interactive Collaboration Terminal Card */}
      <div className="glass-panel rounded-3xl p-5 sm:p-10 lg:p-12 shadow-watercolor border border-parchment-300 relative overflow-hidden mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Connection & Location */}
          <div className="lg:col-span-5 min-w-0 max-w-full space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-50 border border-terracotta-100 text-terracotta-600 text-xs font-mono font-semibold tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>COLLABORATE &amp; CONNECT</span>
            </div>

            <h3 className="text-3xl sm:text-4xl font-extrabold text-charcoal-900 tracking-tight leading-tight">
              Let&apos;s build something <br />
              <span className="font-serif italic text-forest-700 font-normal">
                remarkable together.
              </span>
            </h3>

            <p className="text-sm sm:text-base text-charcoal-600 leading-relaxed">
              Whether you want to discuss scalable backend architectures, collaborate on indie
              AI/mobile apps, or grab a pour-over coffee in Kochi—my inbox is always open.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-xs font-mono text-charcoal-700">
                <MapPin className="w-4 h-4 text-forest-700 shrink-0" />
                <span>Kochi, Kerala, India (Cyber Tower 2, Infopark)</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono text-charcoal-700">
                <Coffee className="w-4 h-4 text-terracotta-600 shrink-0" />
                <span>Open for indie SaaS collaborations &amp; technical advisory</span>
              </div>
            </div>

            {/* Email Copy Card */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-parchment-200/90 border border-parchment-300 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 min-w-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <Mail className="w-4 h-4 text-charcoal-700 shrink-0" />
                <span className="font-mono text-xs text-charcoal-900 font-semibold break-all sm:truncate">
                  {email}
                </span>
              </div>
              <button
                type="button"
                onClick={copyEmail}
                className="min-h-[44px] flex items-center justify-center gap-1.5 px-4 py-2 sm:px-3.5 rounded-xl bg-charcoal-900 text-parchment-50 dark:text-[#141210] hover:bg-terracotta-600 text-xs font-mono transition-colors shrink-0 shadow-sm w-full sm:w-auto"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-[#2C4430]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? 'Copied!' : 'Copy Email'}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Drop-a-Message Terminal Card */}
          <div className="lg:col-span-7 min-w-0 max-w-full">
            <div className="w-full max-w-full overflow-hidden rounded-2xl bg-[#18181B] dark:bg-[#0D0C0B] text-[#FAF7F2] p-5 sm:p-7 shadow-2xl border border-[#27272A] dark:border-[#2F2A25] space-y-4">
              <div className="flex items-center justify-between border-b border-[#27272A] dark:border-[#2F2A25] pb-3 gap-2">
                <div className="flex items-center gap-2 font-mono text-xs text-[#E8DFD1] min-w-0">
                  <Terminal className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">terminal // indie-connect.sh</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                </div>
              </div>

              {status === 'success' ? (
                <div className="py-6 sm:py-8 space-y-5 font-mono">
                  <div className="rounded-2xl bg-[#2C4430]/45 border border-[#4A6B50]/70 p-4 sm:p-5 space-y-2.5 text-left">
                    <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm sm:text-base break-words">
                      <Check className="w-4 h-4 shrink-0" />
                      <span>[200 OK] Payload delivered to Vijith&apos;s inbox.</span>
                    </div>
                    <p className="text-xs text-[#E8DFD1] leading-relaxed break-words">
                      &gt; Ticket {receiptMeta?.ticketId ?? '#VJ-1024'} logged • Routed to Kochi
                      inbox ({receiptMeta?.istTime ? `${receiptMeta.istTime} IST` : 'IST'}). Expect
                      a reply soon.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetTerminal}
                    className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#3A5A40] hover:bg-[#4A6B50] text-[#FAF7F2] text-base sm:text-sm font-bold transition-colors shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>Reset Terminal / Send Another →</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleMessageSubmit} className="space-y-4 font-mono">
                  {/* Hidden spam honeypot field */}
                  <input
                    type="checkbox"
                    name="botcheck"
                    checked={botcheck}
                    onChange={(e) => setBotcheck(e.target.checked)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                    style={{ display: 'none' }}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="min-w-0">
                      <label
                        htmlFor="contact-name"
                        className="block text-[#A8A095] mb-1.5 text-xs"
                      >
                        // Name *
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        disabled={isSubmitting}
                        placeholder="Alex Rivera"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#27272A] dark:bg-[#171512] border border-[#3F3F46] dark:border-[#2F2A25] text-base sm:text-sm text-[#FAF7F2] placeholder:text-[#71717A] dark:placeholder:text-[#7A7268] focus:outline-none focus:border-[#E07A52] disabled:opacity-60"
                      />
                    </div>

                    <div className="min-w-0">
                      <label
                        htmlFor="contact-email"
                        className="block text-[#A8A095] mb-1.5 text-xs"
                      >
                        // Email *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        disabled={isSubmitting}
                        placeholder="alex@company.com"
                        value={senderEmail}
                        onChange={(e) => setSenderEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#27272A] dark:bg-[#171512] border border-[#3F3F46] dark:border-[#2F2A25] text-base sm:text-sm text-[#FAF7F2] placeholder:text-[#71717A] dark:placeholder:text-[#7A7268] focus:outline-none focus:border-[#E07A52] disabled:opacity-60"
                      />
                    </div>
                  </div>

                  {/* Topic Selector Pills */}
                  <div className="min-w-0">
                    <span className="block text-[#A8A095] mb-2 text-xs">// Topic</span>
                    <div
                      role="radiogroup"
                      aria-label="Inquiry topic"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                    >
                      {TOPIC_OPTIONS.map((option) => {
                        const selected = topic === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            disabled={isSubmitting}
                            onClick={() => setTopic(option)}
                            className={`min-h-[44px] px-3 py-2 rounded-xl border text-left text-base sm:text-sm transition-colors break-words disabled:opacity-60 ${
                              selected
                                ? 'bg-[#C85A32]/25 dark:bg-[#E07A52]/20 border-[#DC6C43] dark:border-[#E07A52] text-[#FAF7F2] font-semibold'
                                : 'bg-[#27272A]/80 dark:bg-[#171512] border-[#3F3F46] dark:border-[#2F2A25] text-[#E8DFD1] hover:border-[#71717A] dark:hover:border-[#4A433C]'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <label
                      htmlFor="contact-message"
                      className="block text-[#A8A095] mb-1.5 text-xs"
                    >
                      // Message (min 10 chars) *
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      minLength={10}
                      disabled={isSubmitting}
                      placeholder="Hi Vijith, wanted to connect regarding .NET architecture / an indie build..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full min-h-[112px] px-3.5 py-2.5 rounded-xl bg-[#27272A] dark:bg-[#171512] border border-[#3F3F46] dark:border-[#2F2A25] text-base sm:text-sm text-[#FAF7F2] placeholder:text-[#71717A] dark:placeholder:text-[#7A7268] focus:outline-none focus:border-[#E07A52] resize-y disabled:opacity-60"
                    />
                  </div>

                  {/* Progressive Submitting Status Lines */}
                  {isSubmitting && (
                    <div
                      aria-live="polite"
                      className="rounded-xl bg-[#27272A]/90 dark:bg-[#171512] border border-[#3F3F46] dark:border-[#2F2A25] p-3 space-y-1 text-xs text-emerald-300 break-words"
                    >
                      <div>&gt; Initializing TLS handshake with api.web3forms.com...</div>
                      {transmitStep === 2 && (
                        <div>&gt; Validating payload &amp; transmitting message...</div>
                      )}
                    </div>
                  )}

                  {/* Error & Offline Fallback Block */}
                  {status === 'error' && (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#A94723]/25 border border-[#DC6C43] p-3.5 space-y-3"
                    >
                      <div className="flex items-start gap-2 text-[#F9E7DF] text-xs sm:text-sm font-bold break-words">
                        <AlertTriangle className="w-4 h-4 text-[#E07A52] shrink-0 mt-0.5" />
                        <span>
                          [ERR] Network transmission failed.
                          {errorDetail ? ` (${errorDetail})` : ''}
                        </span>
                      </div>

                      <a
                        href={buildMailtoHref()}
                        className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#C85A32] hover:bg-[#DC6C43] text-[#FAF7F2] text-base sm:text-sm font-bold transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 shrink-0" />
                        <span>Fallback: Open in Mail App →</span>
                      </a>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#C85A32] hover:bg-[#DC6C43] dark:bg-[#E07A52] dark:hover:bg-[#E88B66] disabled:bg-[#3F3F46] disabled:text-[#A8A095] disabled:cursor-not-allowed text-[#FAF7F2] dark:text-[#141210] text-base sm:text-sm font-bold tracking-wider transition-colors shadow-lg"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>{isSubmitting ? 'TRANSMITTING...' : 'TRANSMIT DISPATCH →'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="pt-8 border-t border-parchment-300 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-charcoal-500">
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left">
          <span className="font-bold text-charcoal-800">
            © {new Date().getFullYear()} Vijith V S.
          </span>
          <span className="hidden sm:inline text-charcoal-300">•</span>
          <span>Crafted with Next.js, Three.js, GSAP &amp; Watercolor Arts</span>
        </div>

        {/* Social Links & Back to Top */}
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/vijithvenganoor"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-charcoal-900 transition-colors flex items-center gap-1"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href="https://www.linkedin.com/in/vijithvs/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-charcoal-900 transition-colors flex items-center gap-1"
          >
            <Linkedin className="w-3.5 h-3.5" />
            <span>LinkedIn</span>
          </a>
          <button
            type="button"
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-parchment-200 hover:bg-parchment-300 text-charcoal-800 transition-colors font-semibold"
            aria-label="Back to top"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
