import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import FinalCtaBanner from '../components/FinalCtaBanner';
import { BLOG_POSTS } from '../data/siteData';

export default function Blog() {
  const [selectedPost, setSelectedPost] = useState(null);

  return (
    <main className="bg-white">
      <PageHero
        eyebrow="JOURNAL & ORDERING GUIDES"
        title="Custom Coin Guides & Insights."
        description="Practical guides for military units, police departments, firefighters, and race directors planning custom challenge coins, patches, and medals."
        image="/images/blog/blog-1.jpg"
        imageAlt="Custom challenge coins editorial blog"
        compact
      />

      <section className="py-16 sm:py-24">
        <div className="site-container grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {BLOG_POSTS.map((post, idx) => (
            <Reveal key={post.id} delay={idx * 0.04}>
              <article className="group flex flex-col justify-between h-full">
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="block w-full aspect-[4/3] overflow-hidden bg-[#101C2B] mb-5 cursor-pointer"
                  >
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </button>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C49A4A] mb-2">
                    {post.category} &bull; {post.date}
                  </p>
                  <h2 className="font-serif-display text-2xl font-bold text-[#101C2B] leading-snug mb-3">
                    {post.title}
                  </h2>
                  <p className="text-sm text-[#5A626E] leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPost(post)}
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#101C2B] hover:text-[#C49A4A] cursor-pointer"
                >
                  <span>Read Full Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Article Reader Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-[#101C2B]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white max-w-3xl w-full max-h-[88vh] overflow-y-auto relative shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              aria-label="Close article"
              className="sticky top-4 float-right mr-4 mt-4 w-10 h-10 bg-[#101C2B] text-white flex items-center justify-center hover:bg-[#C49A4A] hover:text-[#101C2B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[16/9] bg-[#101C2B] overflow-hidden">
              <img
                src={selectedPost.image}
                alt={selectedPost.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-8 sm:p-10 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C49A4A]">
                {selectedPost.category} &bull; {selectedPost.date}
              </p>
              <h2 className="font-serif-display text-3xl font-bold text-[#101C2B]">
                {selectedPost.title}
              </h2>
              <div className="space-y-4 text-base text-[#5A626E] leading-relaxed">
                {selectedPost.content.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <div className="pt-6 border-t border-[#EEEEEE]">
                <Link
                  to="/get-a-quote"
                  onClick={() => setSelectedPost(null)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C49A4A] text-[#101C2B] text-xs font-bold uppercase tracking-wider rounded-[4px]"
                >
                  <span>Start Your Custom Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <FinalCtaBanner />
    </main>
  );
}
