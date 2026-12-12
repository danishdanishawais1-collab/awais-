import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import { StudioButton } from '../components/MotionPrimitives';

export const PrivacyPolicyPage: React.FC = () => {
  const { settings } = useStudioData();
  return (
    <>
      <PageHead
        title="Privacy Policy | Awais Digital Studio"
        description="How Awais Digital Studio collects, uses, and protects your contact information."
      />
      <section className="bg-white pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="max-w-[760px] mx-auto px-5 sm:px-8 space-y-6">
          <h1 className="font-display text-4xl text-[#0B1F3A]">Privacy Policy</h1>
          <p className="text-sm text-[#5B6B82]">Last updated: December 2026</p>
          <div className="space-y-4 text-base text-[#5B6B82] leading-relaxed pt-4">
            <p>
              Awais Digital Studio respects your privacy. When you submit the contact form or ask the website assistant to pass along an inquiry, we collect only your name, email address, selected service, budget range, and project message so Awais can respond to your request and prepare a quote.
            </p>
            <p>
              If you use the website AI chat assistant, messages in that conversation may be saved in our private database so we can review context and follow up on your inquiry. Chat messages are sent to our third-party AI provider, Anthropic (Claude), solely to answer your questions about Awais Digital Studio services, pricing, and process. Please do not share sensitive personal, payment, or confidential data inside the chat.
            </p>
            <p>
              We never sell, rent, or share your contact details with third-party marketers. Inquiry records and saved chat transcripts are stored in our private database and are accessible only to Awais Digital Studio.
            </p>
            <p>
              If analytics are enabled, basic aggregate visit counts may be recorded. You may request deletion of your inquiry details or saved chat messages at any time by emailing{' '}
              <a href={`mailto:${settings.email}`} className="underline text-[#0B1F3A]">
                {settings.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export const TermsPage: React.FC = () => {
  return (
    <>
      <PageHead
        title="Terms | Awais Digital Studio"
        description="Project terms, ownership, and payment schedules at Awais Digital Studio."
      />
      <section className="bg-white pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="max-w-[760px] mx-auto px-5 sm:px-8 space-y-6">
          <h1 className="font-display text-4xl text-[#0B1F3A]">Terms of Service</h1>
          <p className="text-sm text-[#5B6B82]">Last updated: October 2026</p>
          <div className="space-y-4 text-base text-[#5B6B82] leading-relaxed pt-4">
            <p>
              All projects begin with a written scope summarizing deliverables, timeline, and total fee. Work is scheduled upon receipt of a 50% initial deposit, with the remaining 50% due upon final approval prior to releasing final source files or launching on your live domain.
            </p>
            <p>
              Upon full payment, you receive full ownership of your finalized logo files, brand assets, and custom website code created for your project.
            </p>
            <p>
              Every package includes a defined number of revision rounds and post-launch support window as stated in your project quote.
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <PageHead
        title="Page Not Found | Awais Digital Studio"
        description="The page you are looking for does not exist."
        noindex
      />
      <section className="bg-white min-h-[70dvh] flex items-center pt-28 pb-20">
        <div className="max-w-[760px] mx-auto px-5 sm:px-8 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">404</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#0B1F3A]">
            This page could not be found.
          </h1>
          <p className="text-base text-[#5B6B82] max-w-md leading-relaxed">
            The link may be outdated or mistyped. Head back to the home page to explore services, work, or pricing.
          </p>
          <div className="pt-2">
            <StudioButton to="/" variant="primary-navy">
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </StudioButton>
          </div>
        </div>
      </section>
    </>
  );
};
