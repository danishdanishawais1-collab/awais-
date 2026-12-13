import React from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { InstantLink } from '../components/InstantLink';
import { useStudioData } from '../context/StudioDataContext';
import { PageHead } from '../components/PageHead';
import {
  MaskedHeadline,
  Reveal,
  ResponsiveImage,
  StudioButton,
} from '../components/MotionPrimitives';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { portfolio } = useStudioData();

  const project = portfolio.find((p) => p.slug === slug);

  if (!project) {
    return (
      <section className="bg-white pt-36 pb-28">
        <PageHead
          title="Project Not Found | Awais Digital Studio"
          description="The requested case study could not be found."
          noindex
        />
        <div className="max-w-[900px] mx-auto px-5 sm:px-8 space-y-6">
          <h1 className="font-display text-4xl text-[#0B1F3A]">Case study not found</h1>
          <p className="text-base text-[#5B6B82]">
            This project may have been moved or removed. You can browse all available case studies on the work page.
          </p>
          <StudioButton to="/work" variant="primary-navy">
            <ArrowLeft className="w-4 h-4" />
            Back to Work
          </StudioButton>
        </div>
      </section>
    );
  }

  const related = portfolio.filter((p) => p.slug !== project.slug).slice(0, 2);

  return (
    <>
      <PageHead
        title={`${project.title} | Awais Digital Studio`}
        description={project.problem}
      />

      <article className="bg-white pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="max-w-[1000px] mx-auto px-5 sm:px-8 space-y-12">
          <div className="space-y-6">
            <InstantLink
              to="/work"
              className="editorial-link text-sm font-medium text-[#5B6B82] hover:text-[#0B1F3A] py-2 min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              All projects
            </InstantLink>

            <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#5B6B82]">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.client}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
              {project.isPlaceholder && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Concept Placeholder</span>
                </>
              )}
            </div>

            <MaskedHeadline
              as="h1"
              lines={[project.title]}
              className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] leading-[1.1] text-[#0B1F3A]"
            />
          </div>

          <div className="rounded-[12px] overflow-hidden border border-[#E3E9F2]">
            <ResponsiveImage
              src={project.image}
              alt={project.title}
              aspectClass="aspect-[16/10]"
              priority
              revealMask
            />
          </div>

          {/* Case Study Narrative */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pt-4">
            <div className="md:col-span-4 space-y-6">
              <Reveal>
                <div>
                  <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                    Client
                  </h2>
                  <p className="text-base text-[#0B1F3A] font-medium mt-1.5">
                    {project.client}
                  </p>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div>
                  <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#5B6B82]">
                    Deliverables
                  </h2>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#0B1F3A]">
                    {project.deliverables.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </div>

            <div className="md:col-span-8 space-y-8">
              <Reveal>
                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl text-[#0B1F3A]">The Problem</h2>
                  <p className="text-base text-[#5B6B82] leading-relaxed">{project.problem}</p>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div className="space-y-2.5">
                  <h2 className="font-display text-2xl text-[#0B1F3A]">What I Did</h2>
                  <p className="text-base text-[#5B6B82] leading-relaxed">{project.whatIDid}</p>
                </div>
              </Reveal>

              <Reveal delay={0.14}>
                <div className="space-y-2.5 p-6 bg-[#F6F8FB] border border-[#E3E9F2] rounded-[12px]">
                  <h2 className="font-display text-2xl text-[#0B1F3A]">Result</h2>
                  <p className="text-base text-[#0B1F3A] leading-relaxed">{project.result}</p>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Additional Gallery Images with Clip-Path Mask Reveal */}
          {project.gallery && project.gallery.length > 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
              {project.gallery.slice(1).map((imgUrl, idx) => (
                <div key={idx} className="rounded-[12px] overflow-hidden border border-[#E3E9F2]">
                  <ResponsiveImage
                    src={imgUrl}
                    alt={`${project.title} detail ${idx + 2}`}
                    aspectClass="aspect-[4/3]"
                    revealMask
                  />
                </div>
              ))}
            </div>
          )}

          {/* Bottom CTA */}
          <div className="pt-10 border-t border-[#E3E9F2] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl text-[#0B1F3A]">
                Want something similar for your business?
              </h2>
              <p className="text-sm text-[#5B6B82] mt-1">
                Tell me what you need and I will send back a clear timeline and quote.
              </p>
            </div>
            <StudioButton
              to={`/contact?service=${encodeURIComponent(project.category)}`}
              variant="primary-navy"
              magnetic
            >
              Start a project
              <ArrowRight className="w-4 h-4" />
            </StudioButton>
          </div>
        </div>
      </article>

      {/* Related Projects */}
      {related.length > 0 && (
        <section className="bg-[#F6F8FB] border-t border-[#E3E9F2] py-20">
          <div className="max-w-[1000px] mx-auto px-5 sm:px-8 space-y-8">
            <h2 className="font-display text-2xl text-[#0B1F3A]">More Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((item) => (
                <InstantLink
                  key={item.id}
                  to={`/work/${item.slug}`}
                  data-cursor="view"
                  className="project-card-surface bg-white border border-[#E3E9F2] rounded-[12px] overflow-hidden block"
                >
                  <ResponsiveImage
                    src={item.image}
                    alt={item.title}
                    aspectClass="aspect-[4/3]"
                    imgClassName="project-card-img"
                    revealMask
                  />
                  <div className="p-6 space-y-1.5">
                    <span className="text-xs text-[#5B6B82]">{item.category}</span>
                    <h3 className="font-display text-xl text-[#0B1F3A]">{item.title}</h3>
                  </div>
                </InstantLink>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
