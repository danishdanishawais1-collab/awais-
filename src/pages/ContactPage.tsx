import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Loader2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import { MaskedHeadline, Reveal, StudioButton } from '../components/MotionPrimitives';

const BUDGET_RANGES = [
  'Under $450 (Logo / Small update)',
  '$450 - $950 (Essential Launch)',
  '$950 - $1,950 (Business Pro)',
  '$1,950+ (Custom project)',
];

export const ContactPage: React.FC = () => {
  const { services, settings } = useStudioData();
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') || '';

  const serviceOptions = useMemo(() => {
    const titles = services.filter((s) => s.active).map((s) => s.title);
    if (preselectedService && !titles.includes(preselectedService)) {
      titles.unshift(preselectedService);
    }
    return titles;
  }, [services, preselectedService]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(
    preselectedService || serviceOptions[0] || 'Logo & Brand Identity Design',
  );
  const [budget, setBudget] = useState(BUDGET_RANGES[1]);
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState(''); // Spam honeypot
  const [humanChallenge, setHumanChallenge] = useState('');
  // Deterministic initial check so SSR and client hydration always match cleanly
  const challengePair = { a: 4, b: 3, answer: 7 };

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeForm, setShakeForm] = useState(false);

  const cleanWa = settings.whatsapp.replace(/[^0-9]/g, '');

  const seo = settings.seoPages?.['/contact'] || {
    title: 'Contact | Awais Digital Studio',
    description:
      'Start a project or ask a question. Reach Awais Digital Studio by form, email, or WhatsApp.',
  };

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setShakeForm(true);
    window.setTimeout(() => setShakeForm(false), 450);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Honeypot check
    if (websiteHoneypot.trim() !== '') {
      setSubmitted(true);
      return;
    }

    // Client-side rate limiting
    try {
      const lastSent = Number(localStorage.getItem('awais_last_inquiry_ts') || '0');
      if (Date.now() - lastSent < 15000) {
        triggerError('Please wait a few seconds before sending another inquiry.');
        return;
      }
    } catch {}

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) {
      triggerError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      triggerError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      triggerError('Please share a short note about your project (at least 10 characters).');
      return;
    }
    if (Number(humanChallenge.trim()) !== challengePair.answer) {
      triggerError(`Please solve the quick check: ${challengePair.a} + ${challengePair.b}.`);
      return;
    }

    setSubmitting(true);

    try {
      // 1. Dynamically load Firebase SDK only on actual form submit
      try {
        const [{ addDoc, collection, serverTimestamp }, { db }] = await Promise.all([
          import('firebase/firestore'),
          import('../lib/firebase'),
        ]);
        await addDoc(collection(db, 'inquiries'), {
          name: trimmedName,
          email: trimmedEmail,
          service,
          budget,
          message: trimmedMessage,
          status: 'New',
          source: 'Contact form',
          sourcePage: window.location.pathname,
          createdAt: serverTimestamp(),
        });
      } catch (fsErr) {
        console.warn('Firestore inquiry write note:', fsErr);
      }

      // 2. Dispatch server notification + visitor auto-confirmation
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          service,
          budget,
          message: trimmedMessage,
          website: websiteHoneypot,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Could not send inquiry right now.');
      }

      try {
        localStorage.setItem('awais_last_inquiry_ts', String(Date.now()));
      } catch {}

      setSubmitted(true);
    } catch (err: any) {
      triggerError(
        err?.message ||
          `Something went wrong while sending. Please message me on WhatsApp at ${settings.phone}.`,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHead title={seo.title} description={seo.description} />

      <section className="bg-white pt-32 pb-16 md:pt-40 md:pb-20 border-b border-[#E3E9F2]">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
            Contact
          </p>
          <MaskedHeadline
            as="h1"
            lines={['Tell me about your project.']}
            className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A] max-w-2xl"
          />
          <p className="text-base sm:text-lg text-[#5B6B82] max-w-2xl leading-relaxed">
            Fill out the short form below or message directly on WhatsApp. I reply personally within 24 hours.
          </p>
        </div>
      </section>

      <section className="bg-[#F6F8FB] py-20 md:py-28">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Direct Contact Channels */}
          <div className="lg:col-span-5 space-y-6">
            <Reveal>
              <div className="bg-white border border-[#E3E9F2] rounded-[12px] p-7 sm:p-8 space-y-7">
                <div>
                  <h2 className="font-display text-2xl text-[#0B1F3A]">Direct channels</h2>
                  <p className="text-sm text-[#5B6B82] mt-1">
                    Prefer a quick chat before sending a full brief?
                  </p>
                </div>

                <div className="space-y-5">
                  <a
                    href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                      'Hello Awais Digital Studio, I would like to discuss a project.',
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-4 p-4 rounded-[10px] bg-[#0B1F3A] text-white hover:bg-[#07152B] transition-all duration-75 active:scale-[0.98] min-h-[56px]"
                  >
                    <div className="flex items-center gap-3">
                      <MessageCircle className="w-5 h-5 text-[#9CC3E8]" />
                      <div>
                        <div className="text-sm font-semibold">Message on WhatsApp</div>
                        <div className="text-xs text-[#9CC3E8] tabular-nums">{settings.phone}</div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#9CC3E8]" />
                  </a>

                  <div className="flex items-start gap-3.5 pt-2">
                    <Mail className="w-5 h-5 text-[#5B6B82] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                        Email
                      </div>
                      <a
                        href={`mailto:${settings.email}`}
                        className="editorial-link text-sm font-medium text-[#0B1F3A] mt-0.5 break-all"
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#5B6B82] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                        Location
                      </div>
                      <p className="text-sm text-[#0B1F3A] mt-0.5">
                        {settings.address} · Working with clients worldwide
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Project Inquiry Form */}
          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <div
                className={`bg-white border border-[#E3E9F2] rounded-[12px] p-7 sm:p-10 ${
                  shakeForm ? 'animate-gentle-shake' : ''
                }`}
              >
                {submitted ? (
                  <div className="py-10 text-center space-y-5 max-w-md mx-auto">
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#0B1F3A] flex items-center justify-center">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                        className="w-7 h-7 text-[#9CC3E8]"
                      >
                        <path
                          d="M5 12.5L9.5 17L19 7.5"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="success-check-path"
                        />
                      </svg>
                    </div>
                    <h2 className="font-display text-3xl text-[#0B1F3A]">Inquiry received</h2>
                    <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                      Thank you, {name}. Your message has been saved and sent to {settings.email}. Expect a personal reply within 24 hours.
                    </p>
                    <div className="pt-2">
                      <StudioButton
                        type="button"
                        variant="outline-navy"
                        onClick={() => {
                          setSubmitted(false);
                          setName('');
                          setEmail('');
                          setMessage('');
                          setHumanChallenge('');
                        }}
                      >
                        Send another note
                      </StudioButton>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    {/* Honeypot field hidden from human visitors */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="website_hp">Website</label>
                      <input
                        id="website_hp"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={websiteHoneypot}
                        onChange={(e) => setWebsiteHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5 group">
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[#5B6B82] group-focus-within:text-[#0B1F3A] group-focus-within:translate-x-0.5 transition-all duration-200"
                        >
                          Your name
                        </label>
                        <div className="field-underline-wrap">
                          <input
                            id="contact-name"
                            type="text"
                            required
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Tariq Mahmood"
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] placeholder:text-[#5B6B82]/60 focus:border-[#0B1F3A] focus:outline-none transition-colors duration-200"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5 group">
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[#5B6B82] group-focus-within:text-[#0B1F3A] group-focus-within:translate-x-0.5 transition-all duration-200"
                        >
                          Email address
                        </label>
                        <div className="field-underline-wrap">
                          <input
                            id="contact-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@company.com"
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] placeholder:text-[#5B6B82]/60 focus:border-[#0B1F3A] focus:outline-none transition-colors duration-200"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5 group">
                        <label
                          htmlFor="contact-service"
                          className="block text-xs font-semibold text-[#5B6B82] group-focus-within:text-[#0B1F3A] group-focus-within:translate-x-0.5 transition-all duration-200"
                        >
                          What do you need?
                        </label>
                        <div className="field-underline-wrap">
                          <select
                            id="contact-service"
                            value={service}
                            onChange={(e) => setService(e.target.value)}
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none transition-colors duration-200"
                          >
                            {serviceOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1.5 group">
                        <label
                          htmlFor="contact-budget"
                          className="block text-xs font-semibold text-[#5B6B82] group-focus-within:text-[#0B1F3A] group-focus-within:translate-x-0.5 transition-all duration-200"
                        >
                          Budget range
                        </label>
                        <div className="field-underline-wrap">
                          <select
                            id="contact-budget"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none transition-colors duration-200"
                          >
                            {BUDGET_RANGES.map((range) => (
                              <option key={range} value={range}>
                                {range}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 group">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[#5B6B82] group-focus-within:text-[#0B1F3A] group-focus-within:translate-x-0.5 transition-all duration-200"
                      >
                        Project details
                      </label>
                      <div className="field-underline-wrap">
                        <textarea
                          id="contact-message"
                          required
                          rows={5}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="Share what your business does, any links or examples you like, and your target launch date."
                          className="w-full px-4 py-3 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] placeholder:text-[#5B6B82]/60 focus:border-[#0B1F3A] focus:outline-none transition-colors duration-200"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 max-w-xs group">
                      <label
                        htmlFor="contact-check"
                        className="block text-xs font-semibold text-[#5B6B82] group-focus-within:text-[#0B1F3A] group-focus-within:translate-x-0.5 transition-all duration-200"
                      >
                        Quick spam check: What is {challengePair.a} + {challengePair.b}?
                      </label>
                      <div className="field-underline-wrap">
                        <input
                          id="contact-check"
                          type="number"
                          inputMode="numeric"
                          required
                          value={humanChallenge}
                          onChange={(e) => setHumanChallenge(e.target.value)}
                          placeholder="Answer"
                          className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none transition-colors duration-200"
                        />
                      </div>
                    </div>

                    {errorMsg && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-[8px] bg-[#F6F8FB] border border-[#0B1F3A]/30 text-sm text-[#0B1F3A]"
                      >
                        {errorMsg}
                      </div>
                    )}

                    <StudioButton
                      type="submit"
                      disabled={submitting}
                      variant="primary-navy"
                      magnetic
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Sending inquiry...
                        </>
                      ) : (
                        'Send inquiry'
                      )}
                    </StudioButton>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
};
