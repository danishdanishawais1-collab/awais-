import React, { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Check, Loader2, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import { MaskedHeadline, Reveal, StudioButton } from '../components/MotionPrimitives';
import { TurnstileWidget, type TurnstileWidgetHandle } from '../components/TurnstileWidget';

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
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(
    preselectedService || serviceOptions[0] || 'Logo & Brand Identity Design',
  );
  const [budget, setBudget] = useState(BUDGET_RANGES[1]);
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState(''); // Spam honeypot
  const [turnstileToken, setTurnstileToken] = useState('');
  const turnstileRef = useRef<TurnstileWidgetHandle | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showWhatsappOnError, setShowWhatsappOnError] = useState(false);
  const [shakeForm, setShakeForm] = useState(false);

  const turnstileSiteKey = (
    import.meta.env.VITE_TURNSTILE_SITE_KEY ||
    settings.turnstileSiteKey ||
    ''
  ).trim();

  const cleanWa = settings.whatsapp.replace(/[^0-9]/g, '');
  const waDirectUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    'Hello Awais Digital Studio, I would like to discuss a project.',
  )}`;

  const seo = settings.seoPages?.['/contact'] || {
    title: 'Contact | Awais Digital Studio',
    description:
      'Start a project or ask a question. Reach Awais Digital Studio by form, email, or WhatsApp.',
  };

  const triggerError = (msg: string, showWhatsapp = false) => {
    setErrorMsg(msg);
    setShowWhatsappOnError(showWhatsapp);
    setShakeForm(true);
    window.setTimeout(() => setShakeForm(false), 450);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setShowWhatsappOnError(false);

    // Honeypot check
    if (websiteHoneypot.trim() !== '') {
      setSubmitted(true);
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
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
    if (turnstileSiteKey && !turnstileToken) {
      triggerError('Please complete the human check');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone || undefined,
          service,
          budget,
          message: trimmedMessage,
          website: websiteHoneypot,
          turnstileToken: turnstileToken || undefined,
          sourcePage: '/contact',
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        code?: string;
        error?: string;
      };

      if (!res.ok) {
        turnstileRef.current?.reset();
        if (res.status === 403 || data.code === 'turnstile_failed') {
          triggerError('Please complete the human check');
          return;
        }
        if (res.status === 429 || data.code === 'rate_limited') {
          triggerError('Too many attempts, try later', true);
          return;
        }
        if (res.status === 400 && data.error) {
          triggerError(data.error);
          return;
        }
        triggerError('Something went wrong, please message me on WhatsApp', true);
        return;
      }

      turnstileRef.current?.reset();
      setSubmitted(true);
    } catch {
      turnstileRef.current?.reset();
      triggerError('Something went wrong, please message me on WhatsApp', true);
    } finally {
      setSubmitting(false);
    }
  };

  const submitDisabled = submitting || (Boolean(turnstileSiteKey) && !turnstileToken);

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
                    href={waDirectUrl}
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
                      <Check className="w-7 h-7 text-[#9CC3E8]" aria-hidden="true" />
                    </div>
                    <h2 className="font-display text-3xl text-[#0B1F3A]">Inquiry received</h2>
                    <p className="text-sm sm:text-base text-[#5B6B82] leading-relaxed">
                      Thank you, {name}. Thanks, I received your inquiry and will reply within 24 hours.
                    </p>
                    <div className="pt-2">
                      <StudioButton
                        type="button"
                        variant="outline-navy"
                        onClick={() => {
                          setSubmitted(false);
                          setName('');
                          setEmail('');
                          setPhone('');
                          setMessage('');
                          setTurnstileToken('');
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
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          Your name
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Tariq Mahmood"
                          className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] placeholder:text-[#5B6B82]/60 focus:border-[#0B1F3A] transition-colors"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          Email address
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@company.com"
                          className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] placeholder:text-[#5B6B82]/60 focus:border-[#0B1F3A] transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold text-[#0B1F3A]"
                      >
                        Phone / WhatsApp (optional)
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+92 300 0000000"
                        className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] placeholder:text-[#5B6B82]/60 focus:border-[#0B1F3A] transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-service"
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          What do you need?
                        </label>
                        <select
                          id="contact-service"
                          value={service}
                          onChange={(e) => setService(e.target.value)}
                          className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] focus:border-[#0B1F3A] transition-colors"
                        >
                          {serviceOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-budget"
                          className="block text-xs font-semibold text-[#0B1F3A]"
                        >
                          Budget range
                        </label>
                        <select
                          id="contact-budget"
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          className="w-full min-h-[46px] px-4 py-2.5 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] focus:border-[#0B1F3A] transition-colors"
                        >
                          {BUDGET_RANGES.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-[#0B1F3A]"
                      >
                        Project details
                      </label>
                      <textarea
                        id="contact-message"
                        required
                        rows={5}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share what your business does, any links or examples you like, and your target launch date."
                        className="w-full px-4 py-3 rounded-[8px] bg-white border border-[#E3E9F2] text-base text-[#0B1F3A] placeholder:text-[#5B6B82]/60 focus:border-[#0B1F3A] transition-colors"
                      />
                    </div>

                    {turnstileSiteKey && (
                      <div className="space-y-1.5">
                        <span className="block text-xs font-semibold text-[#0B1F3A]">
                          Human check
                        </span>
                        <TurnstileWidget
                          ref={turnstileRef}
                          siteKey={turnstileSiteKey}
                          onToken={(token) => {
                            setTurnstileToken(token);
                            if (token && errorMsg === 'Please complete the human check') {
                              setErrorMsg('');
                            }
                          }}
                        />
                      </div>
                    )}

                    {errorMsg && (
                      <div
                        role="alert"
                        className="p-4 rounded-[8px] bg-[#F6F8FB] border border-[#0B1F3A]/30 text-sm text-[#0B1F3A] space-y-3"
                      >
                        <p>{errorMsg}</p>
                        {showWhatsappOnError && (
                          <a
                            href={waDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-[8px] bg-[#0B1F3A] text-white text-xs font-semibold hover:bg-[#07152B] transition-colors"
                          >
                            <MessageCircle className="w-4 h-4 text-[#9CC3E8]" />
                            <span>Message on WhatsApp</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    )}

                    <StudioButton
                      type="submit"
                      disabled={submitDisabled}
                      variant="primary-navy"
                      magnetic={!submitDisabled}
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
