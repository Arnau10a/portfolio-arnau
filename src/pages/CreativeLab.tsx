import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Asterisk,
  Box,
  ChevronLeft,
  ChevronRight,
  Film,
  Mail,
  Music,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { CreativeVideoPlayer } from '../components/creative/CreativeVideoPlayer';
import { CONTACT } from '../data/portfolioData';

interface CreativeLabProps {
  onBackHome: () => void;
}

const CREATIVE_ROLES = [
  'VJ & Stage Visuals',
  '3D Motion & Tour Promos',
  'Audio-Reactive Spotify Canvas',
  'Cover & Merch Art Direction',
  'Real-Time Shaders & WebGL',
];

const AUDIO_REACTIVE_RELEASES = [
  {
    artist: 'César Almena',
    track: 'Shake the Party',
    badge: 'César Almena · Shake the Party',
    video: '/assets/creative/releases/cesar_almena_shake_the_party_reel.mp4',
    poster: '/assets/creative/releases/cesar_almena_shake_the_party_reel.webp',
    hasAudio: true,
  },
  {
    artist: 'USH',
    track: 'Azkaban',
    badge: 'USH · Azkaban',
    video: '/assets/creative/releases/ush_azkaban_reel.mp4',
    poster: '/assets/creative/releases/ush_azkaban_reel.webp',
    hasAudio: true,
  },
  {
    artist: 'Bárbara Lago',
    track: 'Too Fast For Love',
    badge: 'Bárbara Lago · Too Fast For Love',
    video: '/assets/creative/releases/barbara_lago_too_fast_reel.mp4',
    poster: '/assets/creative/releases/barbara_lago_too_fast_reel.webp',
    hasAudio: true,
  },
  {
    artist: 'David Meiser',
    track: '3D Helmet Loop',
    badge: 'David Meiser · 3D Helmet Loop',
    video: '/assets/creative/releases/david_meiser_helmet_canvas.mp4',
    poster: '/assets/creative/releases/david_meiser_helmet_canvas.webp',
    hasAudio: false,
  },
  {
    artist: 'Evil Grimace',
    track: "J'attends La Pluie",
    badge: "Evil Grimace · J'attends La Pluie",
    video: '/assets/creative/releases/evil_grimace_pluie_reel.mp4',
    poster: '/assets/creative/releases/evil_grimace_pluie_reel.webp',
    hasAudio: true,
  },
  {
    artist: 'SUMMIT (DE)',
    track: 'YESTERDAY',
    badge: 'SUMMIT (DE) · YESTERDAY',
    video: '/assets/creative/releases/summit_yesterday_reel.mp4',
    poster: '/assets/creative/releases/summit_yesterday_reel.webp',
    hasAudio: true,
  },
  {
    artist: 'Remon Verhoeve',
    track: 'Real Deal',
    badge: 'Remon Verhoeve · Real Deal',
    video: '/assets/creative/releases/remon_real_deal_canvas.mp4',
    poster: '/assets/creative/releases/remon_real_deal_canvas.webp',
    hasAudio: true,
  },
  {
    artist: 'FNCH',
    track: 'Forever Was a Lie',
    badge: 'FNCH · Forever Was a Lie',
    video: '/assets/creative/releases/fnch_forever_canvas.mp4',
    poster: '/assets/creative/releases/fnch_forever_canvas.webp',
    hasAudio: true,
  },
];

const SEBVERA_DM525_PACK = [
  {
    title: 'This Is Techno · 12s Reel',
    badge: 'This Is Techno · 12s Reel',
    video: '/assets/creative/releases/sebvera_this_is_techno_reel.mp4',
    poster: '/assets/creative/releases/sebvera_this_is_techno_reel.webp',
    hasAudio: true,
  },
  {
    title: 'CALL ME · 12s Reel',
    badge: 'CALL ME · 12s Reel',
    video: '/assets/creative/releases/sebvera_call_me_reel.mp4',
    poster: '/assets/creative/releases/sebvera_call_me_reel.webp',
    hasAudio: true,
  },
  {
    title: 'DM525 · Spotify Canvas',
    badge: 'DM525 · Spotify Canvas',
    video: '/assets/creative/releases/sebvera_dm525_canvas.mp4',
    poster: '/assets/creative/releases/sebvera_dm525_canvas.webp',
    hasAudio: false,
  },
];

const BIOMECH_RELIC_SERIES = [
  {
    label: 'Relic // 08 · Sculpture Study',
    badge: 'Sculpture Study',
    src: '/assets/creative/releases/biomech_relic_sculpture.webp',
  },
  {
    label: 'Relic // 08 · Editorial Poster',
    badge: 'Editorial Poster',
    src: '/assets/creative/releases/biomech_relic_poster.webp',
  },
];

const LOGO_ALPHA_LOOPS = [
  {
    name: 'Dymension',
    video: '/assets/creative/logos/01_logo_M.webm',
    poster: '/assets/creative/logos/01_logo_M.webp',
  },
  {
    name: 'FURY',
    video: '/assets/creative/logos/02_logo_FURY.webm',
    poster: '/assets/creative/logos/02_logo_FURY.webp',
  },
  {
    name: 'DELREVES',
    video: '/assets/creative/logos/03_logo_DELREVES.webm',
    poster: '/assets/creative/logos/03_logo_DELREVES.webp',
  },
  {
    name: 'SLVL',
    video: '/assets/creative/logos/04_logo_SLVL.webm',
    poster: '/assets/creative/logos/04_logo_SLVL.webp',
  },
];

const FLORA_SERIES = [
  { src: '/assets/laboratory/GENERATIVE_FLORA.webp', label: 'Visual Study 01 — Bloom' },
  { src: '/assets/laboratory/GENERATIVE_FLORA (3).webp', label: 'Visual Study 02 — Pulse' },
  { src: '/assets/laboratory/GENERATIVE_FLORA (8).webp', label: 'Visual Study 03 — Canopy' },
];

export const CreativeLab: React.FC<CreativeLabProps> = ({ onBackHome }) => {
  const releasesSliderRef = useRef<HTMLDivElement>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);
  const [sliderProgress, setSliderProgress] = useState(0);

  const updateSliderButtons = () => {
    const el = releasesSliderRef.current;
    if (!el) return;
    const maxScroll = Math.max(el.scrollWidth - el.clientWidth, 1);
    setCanScrollPrev(el.scrollLeft > 8);
    setCanScrollNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
    setSliderProgress(Math.min(1, Math.max(0, el.scrollLeft / maxScroll)));
  };

  const scrollReleases = (direction: -1 | 1) => {
    const el = releasesSliderRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.72, 280);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const scrollToPage = (pageIndex: number, totalPages: number) => {
    const el = releasesSliderRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const target = totalPages <= 1 ? 0 : (maxScroll * pageIndex) / (totalPages - 1);
    el.scrollTo({ left: target, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F3F5F6] text-[#0C1016]">
      <div className="mx-auto max-w-[1440px] px-5 pt-28 pb-20 sm:px-10 sm:pt-36 md:px-14">
        <button
          type="button"
          onClick={onBackHome}
          className="mb-10 inline-flex items-center gap-3 rounded-full bg-[#D9E0E3] p-1.5 pr-5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#0C1016] transition-transform duration-300 hover:scale-105 cursor-pointer"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0C1016] text-white">
            <ArrowLeft size={13} />
          </span>
          <span>Back to Portfolio</span>
        </button>

        <p className="mb-4 text-xs font-medium uppercase tracking-[0.16em] text-[#707580]">
          VJ · 3D Motion · Visual Direction · {CONTACT.location}
        </p>
        <h1
          className="max-w-5xl text-4xl font-medium tracking-[-0.03em] leading-[1.04] text-[#0C1016] sm:text-6xl lg:text-[4.5rem]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          High-impact <span className="text-[#8d929c]">3D visuals</span>, stage
          loops, and chrome art direction for live shows &amp; music releases.
        </h1>

        <div className="mt-8 flex flex-wrap items-center gap-2.5">
          {CREATIVE_ROLES.map((role) => (
            <span
              key={role}
              className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-medium text-[#0C1016] shadow-2xs"
            >
              {role}
            </span>
          ))}
        </div>

        <div className="mt-14 space-y-12">
          {/* Customizable DJ & Festival 3D Promo Templates */}
          <article className="rounded-[32px] bg-[#161B22] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Sparkles size={13} />
                  <span>Customizable 3D Templates · Lineup Announcements · Artist Reels</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">DJ &amp; Festival </span>
                  <span className="text-white/45">Promo Templates</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Blender 5.3 Geometry Nodes',
                  'Liquid Mercury Morph',
                  '4:5 Feed & 9:16 Reels',
                  'Parametric CLI Pipeline',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-[64fr_45fr_45fr] lg:items-stretch">
              <CreativeVideoPlayer
                src="/assets/creative/templates/festival_lineup_template_4x5.mp4"
                poster="/assets/creative/templates/festival_lineup_template_4x5.webp"
                badge="Festival Lineup · 4:5 Feed"
                title="Festival Lineup Template (4:5 Liquid Chrome)"
                variant="player"
                className="aspect-[4/5] rounded-2xl border border-white/10 sm:rounded-3xl sm:col-span-2 lg:col-span-1"
              />

              <CreativeVideoPlayer
                src="/assets/creative/templates/solo_dj_mercury_morph_9x16.mp4"
                poster="/assets/creative/templates/solo_dj_mercury_morph_9x16.webp"
                badge="Solo DJ Morph · 9:16 Loop"
                title="Solo DJ Mercury Morph (9:16 Label-to-Artist)"
                variant="player"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <CreativeVideoPlayer
                src="/assets/creative/releases/saltarus_alignment_canvas.mp4"
                poster="/assets/creative/releases/saltarus_alignment_canvas.webp"
                badge="Saltarus · 9:16 Alignment"
                title="Saltarus — Alignment (9:16 DJ Promo Template)"
                variant="ambient"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                Parametric Blender 5.3 Geometry Nodes templates rendered in Cycles OptiX for
                rapid event and artist announcements. Includes a 4:5 festival lineup reveal
                and a seamless 9:16 liquid-mercury morph transitioning from a label emblem
                into 3D artist typography under an industrial warehouse HDRI.
              </p>
            </div>
          </article>

          {/* New Showcase 1: Audio-Reactive Release Visuals */}
          <article className="rounded-[32px] bg-[#0C1016] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Music size={13} />
                  <span>Audio-Reactive 3D · Spotify Canvas · Release Reels</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">Audio-Reactive </span>
                  <span className="text-white/45">Release Visuals</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Blender 5.3 Cycles',
                  'Audio Envelope Sync',
                  'Spotify Canvas 9:16',
                  'Sound-Synced Drops',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-8 text-xs font-medium uppercase tracking-[0.14em] text-white/55">
              {AUDIO_REACTIVE_RELEASES.length} Canvases · Spotify Preview
            </p>

            <div className="relative mt-4">
              <div
                ref={releasesSliderRef}
                onScroll={updateSliderButtons}
                className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory scroll-smooth sm:gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {AUDIO_REACTIVE_RELEASES.map((item) => (
                  <div
                    key={item.badge}
                    className="w-[76%] shrink-0 snap-start sm:w-[calc((100%-1.25rem)/2.25)] lg:w-[calc((100%-3.75rem)/3.35)]"
                  >
                    <CreativeVideoPlayer
                      src={item.video}
                      poster={item.poster}
                      spotifyHud={{ artist: item.artist, track: item.track }}
                      title={`${item.artist} — ${item.track}`}
                      hasAudio={item.hasAudio}
                      hideBottomDock
                      variant={item.hasAudio ? 'player' : 'ambient'}
                      className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
                    />
                  </div>
                ))}
              </div>

              {canScrollPrev && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#0C1016] via-[#0C1016]/60 to-transparent sm:w-16"
                  />
                  <button
                    type="button"
                    onClick={() => scrollReleases(-1)}
                    aria-label="Previous release visuals"
                    className="absolute top-1/2 left-2.5 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0C1016]/85 text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:bg-white hover:text-[#0C1016] sm:left-3 sm:h-11 sm:w-11 cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                </>
              )}
              {canScrollNext && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-[#0C1016] via-[#0C1016]/65 to-transparent sm:w-20"
                  />
                  <button
                    type="button"
                    onClick={() => scrollReleases(1)}
                    aria-label="Next release visuals"
                    className="absolute top-1/2 right-2.5 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0C1016]/85 text-white shadow-xl backdrop-blur-md transition-all hover:scale-105 hover:bg-white hover:text-[#0C1016] sm:right-3 sm:h-11 sm:w-11 cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            <div className="mt-4 flex items-center justify-center gap-2">
              {[0, 1, 2].map((dotIdx) => {
                const activeDot = Math.min(2, Math.round(sliderProgress * 2));
                const isActive = activeDot === dotIdx;
                return (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => scrollToPage(dotIdx, 3)}
                    aria-label={`Jump to release group ${dotIdx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-8 bg-white' : 'w-2 bg-white/25 hover:bg-white/45'
                    }`}
                  />
                );
              })}
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                Python audio-envelope &amp; kick extraction driving Blender 5.3 Cycles
                OptiX animations frame-by-frame for César Almena (<em>Shake the Party</em>),
                USH (<em>Azkaban</em>), Bárbara Lago (<em>Too Fast For Love</em>), David
                Meiser, Evil Grimace (<em>J&apos;attends La Pluie</em>), SUMMIT (DE) (
                <em>YESTERDAY</em>), Remon Verhoeve (<em>Real Deal</em>), and FNCH (
                <em>Forever Was a Lie</em>). Unmute via the player controls to hear
                the drop synchronization.
              </p>
            </div>
          </article>

          {/* New Showcase 2: SLVL — Designer Drugs (16:9 LED + 9:16 Warehouse Stage) */}
          <article className="rounded-[32px] bg-[#161B22] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Film size={13} />
                  <span>Mainstage LED · Audio-Reactive Capsule · Warehouse Simulation</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">SLVL </span>
                  <span className="text-white/45">Designer Drugs</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  '16:9 Stage LED',
                  'Audio-Reactive Physics',
                  'Warehouse Stage Sim',
                  'Cycles OptiX',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[19fr_6fr] lg:items-stretch">
              <CreativeVideoPlayer
                src="/assets/creative/releases/slvl_designer_drugs_led.mp4"
                poster="/assets/creative/releases/slvl_designer_drugs_led.webp"
                badge="Stage LED · 16:9 Audio Sync"
                title="SLVL — Designer Drugs (16:9 Stage LED)"
                hasAudio
                variant="player"
                className="aspect-video rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <div className="group relative aspect-[9/16] overflow-hidden rounded-2xl border border-white/10 bg-black sm:rounded-3xl">
                <img
                  src="/assets/creative/releases/slvl_warehouse_stage.webp"
                  alt="SLVL Designer Drugs 3D industrial warehouse DJ stage simulation"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
                <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/85 backdrop-blur-xs">
                  Warehouse Stage · 9:16
                </span>
              </div>
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                23.5-second audio-reactive LED visual (&ldquo;Overload Capsule&rdquo;) built
                from scratch in Blender 5.3 Cycles, shattering crimson-chrome geometry
                on the drop and pre-visualized inside a full 3D industrial warehouse DJ
                stage.
              </p>
            </div>
          </article>

          {/* New Showcase 3: SEBVERA — DM525 Release Pack */}
          <article className="rounded-[32px] bg-[#0C1016] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Music size={13} />
                  <span>Dolma Records · 160 BPM EP Pack · Multi-Track System</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">SEBVERA </span>
                  <span className="text-white/45">DM525 Release Pack</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Dolma Records',
                  '160 BPM Sync',
                  '2x 9:16 Reels',
                  'Seamless Spotify Canvas',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
              {SEBVERA_DM525_PACK.map((item) => (
                <CreativeVideoPlayer
                  key={item.title}
                  src={item.video}
                  poster={item.poster}
                  badge={item.badge}
                  title={`SEBVERA — ${item.title}`}
                  hasAudio={item.hasAudio}
                  variant={item.hasAudio ? 'player' : 'ambient'}
                  className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
                />
              ))}
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                Companion 3D worlds built for SEBVERA&apos;s DM525 EP on Dolma Records:
                faceted obsidian prism monolith (<em>This Is Techno</em>), dual parabolic
                transmission dishes &amp; 24-bar equalizer hex tunnel (<em>CALL ME</em>), and a
                text-free 6-second 16-beat Spotify Canvas loop.
              </p>
            </div>
          </article>

          {/* New Showcase 4: Relic // 08 — Biomech Dichroic Core */}
          <article className="rounded-[32px] bg-[#161B22] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Sparkles size={13} />
                  <span>3D Sculpture · Key Art · Dichroic Glass &amp; Liquid Chrome</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">Relic // 08 </span>
                  <span className="text-white/45">Biomech Core</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Liquid Chrome Cage',
                  'Dichroic Crystal Core',
                  '4:5 Key Art',
                  'Blender Cycles',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {BIOMECH_RELIC_SERIES.map((item) => (
                <div
                  key={item.label}
                  className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-black sm:rounded-3xl"
                >
                  <img
                    src={item.src}
                    alt={item.label}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                  />
                  <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/85 backdrop-blur-xs">
                    {item.badge}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                Sculptural 4:5 key art piece combining a biomorphic liquid-chrome cage,
                faceted cobalt dichroic core, and orbital rings rendered in Cycles for
                cover art and print editions.
              </p>
            </div>
          </article>

          {/* Showcase 1: Club Stage LED & Liquid Prism (9:16 Cycles + Real Blender Viewport) */}
          <article className="rounded-[32px] bg-[#0C1016] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Film size={13} />
                  <span>Stage LED Mockup · Liquid Prism · Blender 5.3 Viewport</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">Club Stage LED </span>
                  <span className="text-white/45">&amp; Liquid Prism</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'LED Stage Booth',
                  'Obsidian Prism Shader',
                  'Blender 5.3 Viewport',
                  '9:16 Club Loops',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              <CreativeVideoPlayer
                src="/assets/creative/stage/club_led_booth_9x16.mp4"
                poster="/assets/creative/stage/club_led_booth_9x16.webp"
                badge="Stage LED · Final"
                title="Club Stage LED Booth — Final Render"
                variant="player"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <CreativeVideoPlayer
                src="/assets/creative/stage/club_led_booth_blender_9x16_solid.mp4"
                poster="/assets/creative/stage/club_led_booth_blender_9x16_solid.webp"
                badge="Blender · Solid"
                title="Club Stage LED Booth — Blender Solid Viewport"
                variant="ambient"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <CreativeVideoPlayer
                src="/assets/creative/stage/bolt_liquid_prism_9x16.mp4"
                poster="/assets/creative/stage/bolt_liquid_prism_9x16.webp"
                badge="Liquid Prism · Final"
                title="Liquid Prism — Final Cycles Render"
                variant="player"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <CreativeVideoPlayer
                src="/assets/creative/stage/bolt_liquid_prism_blender_9x16_material.mp4"
                poster="/assets/creative/stage/bolt_liquid_prism_blender_9x16_material.webp"
                badge="Blender · Material"
                title="Liquid Prism — Blender Material Preview"
                variant="ambient"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                360° obsidian liquid-prism emblem and full 3D club booth LED wall
                mockup built in Blender 5.3 Cycles, paired with direct vertical
                Blender viewport captures in Solid and Material Preview modes.
              </p>
            </div>
          </article>

          {/* Showcase 2: KRONIK — Oil-Slick Techno Sigil (9:16 Final + Horizontal Blender Wireframe) */}
          <article className="rounded-[32px] bg-[#161B22] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Box size={13} />
                  <span>Techno Sigil · Thin-Film Iridescence · Blender Wireframe</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">KRONIK </span>
                  <span className="text-white/45">Oil-Slick Sigil</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Thin-Film Oil-Slick',
                  '9:16 Orbital Loop',
                  'Blender 5.3 Wireframe',
                  'Cycles OptiX',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-[9fr_24fr] lg:items-stretch">
              <CreativeVideoPlayer
                src="/assets/creative/stage/kronik_oil_slick_9x16.mp4"
                poster="/assets/creative/stage/kronik_oil_slick_9x16.webp"
                badge="Oil-Slick · Final"
                title="KRONIK — Oil-Slick Techno Sigil"
                variant="player"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <CreativeVideoPlayer
                src="/assets/creative/stage/kronik_oil_slick_blender_wireframe.mp4"
                poster="/assets/creative/stage/kronik_oil_slick_blender_wireframe.webp"
                badge="Blender 5.3 · Wireframe Layout"
                title="KRONIK — Blender 5.3 Wireframe Layout"
                variant="player"
                className="aspect-video lg:aspect-auto rounded-2xl border border-white/10 sm:rounded-3xl"
              />
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                Custom brutalist techno sigil and counter-rotating orbital ring
                shaded with Blender 5.3 native Thin-Film interference (4D-driven
                oil-slick chrome), showcased alongside its live horizontal Blender
                wireframe viewport pass.
              </p>
            </div>
          </article>

          {/* Unified Showcase: Cyber Chrome & Star Spiral (9:16 vertical motion + 1:1 2K Totem) */}
          <article className="rounded-[32px] bg-[#0C1016] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Film size={13} />
                  <span>9:16 Stage &amp; Reel Loops · 2K Key Art · Breakdown</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">Cyber Chrome </span>
                  <span className="text-white/45">&amp; Star Spiral</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  '9:16 Reels / Spotify Canvas',
                  'VJ Stage Loops',
                  '2K Cover & Merch',
                  'Blender Cycles',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* 9fr : 9fr : 16fr aligns two 9:16 vertical frames and one 1:1 square frame to identical height */}
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-[9fr_9fr_16fr] lg:items-stretch">
              <CreativeVideoPlayer
                src="/assets/creative/chrome_star_cv_breakdown.mp4"
                poster="/assets/creative/chrome_star_poster.webp"
                badge="Process Breakdown"
                title="Chrome Star Spiral — Process Breakdown"
                variant="player"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <CreativeVideoPlayer
                src="/assets/creative/chrome_star_5s_loop_lorem.mp4"
                poster="/assets/creative/chrome_star_poster.webp"
                badge="5s Loop"
                title="Chrome Star Spiral — 5s Loop"
                variant="ambient"
                className="aspect-[9/16] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <div className="aspect-square overflow-hidden rounded-2xl border border-white/10 bg-black/30 sm:col-span-2 sm:rounded-3xl lg:col-span-1">
                <img
                  src="/assets/creative/cyber_chrome_totem.webp"
                  alt="Cyber Chrome Totem 2K Blender render"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                Cohesive chrome sculpture and motion system rendered in Blender
                Cycles: vertical 9:16 spiral loops and wireframe/clay breakdown
                passes for Spotify Canvas, Reels, and LED totems, paired with a 2K
                liquid-metal totem centerpiece for cover art and capsule merch.
              </p>
            </div>
          </article>

          {/* Showcase 2: NOT HOUSE CLUB — Merch Design, 3D Cloth Sim & Drop Platform */}
          <article className="rounded-[32px] bg-[#23272D] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/50">
                  <Shirt size={13} />
                  <span>Merchandise · 3D Cloth Sim · Drop Web Platform</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">NOT HOUSE CLUB </span>
                  <span className="text-white/45">Drop 01</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  'Blender / CLO3D Cloth Sim',
                  '300 DPI Print Specs',
                  'Next.js + GSAP',
                  'Supabase Waitlist',
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-black/25 px-3.5 py-1.5 text-xs font-medium text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
              <CreativeVideoPlayer
                src="/assets/creative/merch/wind-loop.mp4"
                poster="/assets/creative/merch/back.webp"
                badge="Cloth Sim · Loop"
                title="NOT HOUSE CLUB — 3D Cloth Wind Loop"
                variant="ambient"
                className="aspect-[6/7] rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <div className="aspect-[6/7] overflow-hidden rounded-2xl border border-white/10 bg-black/25 sm:rounded-3xl">
                <img
                  src="/assets/creative/merch/front.webp"
                  alt="NOT HOUSE CLUB front garment 3D render"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="aspect-[6/7] overflow-hidden rounded-2xl border border-white/10 bg-black/25 sm:rounded-3xl">
                <img
                  src="/assets/creative/merch/back.webp"
                  alt="NOT HOUSE CLUB back garment 3D render"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="aspect-[6/7] overflow-hidden rounded-2xl border border-white/10 bg-black/25 sm:rounded-3xl">
                <img
                  src="/assets/creative/merch/detail.webp"
                  alt="NOT HOUSE CLUB back print detail render"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                End-to-end merchandise capsule &amp; limited-drop web architecture:
                300 DPI print-ready graphics, Blender/CLO3D wind-simulated garment
                loops, photorealistic product renders, and a brutalist Next.js +
                GSAP + Supabase waitlist platform.
              </p>
            </div>
          </article>

          {/* Showcase 3: 3D Logo Systems & VJ Alpha Loops */}
          <article className="rounded-[32px] bg-[#3A3E44] p-7 text-white sm:p-11 md:p-14 lg:rounded-[48px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/55">
                  <Box size={13} />
                  <span>Artist Identity · Transparent Alpha Loops · Showreel</span>
                </span>
                <h2
                  className="mt-2 text-4xl font-medium tracking-[-0.03em] leading-[1.02] sm:text-6xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <span className="text-white">3D Logo Systems </span>
                  <span className="text-white/45">&amp; VJ Alpha Loops</span>
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {['Alpha WebM Loops', 'SVG-to-OBJ Pipeline', 'Blender Python', 'Wireframe + Clay'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-black/20 px-3.5 py-1.5 text-xs font-medium text-white/85"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>

            <div className="mt-8 space-y-5">
              <CreativeVideoPlayer
                src="/assets/creative/logos/logos_showreel.mp4"
                badge="Process Showreel"
                title="3D Logo Systems — Process Showreel"
                variant="player"
                className="aspect-video w-full rounded-2xl border border-white/10 sm:rounded-3xl"
              />

              <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
                {LOGO_ALPHA_LOOPS.map((logo) => (
                  <CreativeVideoPlayer
                    key={logo.name}
                    src={logo.video}
                    poster={logo.poster}
                    bottomBadge={logo.name}
                    title={`${logo.name} — 3D Alpha Loop`}
                    variant="ambient"
                    fit="contain"
                    className="aspect-[4/5] rounded-2xl border border-white/10 !bg-[#0C1016] sm:rounded-3xl"
                    videoClassName="p-2 transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ))}
              </div>
            </div>

            <div className="mt-8 border-t border-white/15 pt-6 flex items-start gap-3.5">
              <Asterisk
                size={20}
                strokeWidth={1.8}
                className="mt-0.5 shrink-0 text-white/85"
                aria-hidden="true"
              />
              <p className="max-w-3xl text-sm leading-relaxed text-white/80 sm:text-[15px]">
                Automated SVG-to-3D geometry &amp; Blender Cycles pipeline turning flat
                artist and label wordmarks into transparent 4:5 alpha VJ loops,
                stage screen overlays, and wireframe/clay process reels.
              </p>
            </div>
          </article>

          {/* Showcase 4: Generative Flora — Live Visual & Lighting Moods */}
          <section className="pt-4">
            <p className="mb-3 text-xs font-medium tracking-wide text-[#707580]">
              Live Visuals &amp; Atmospheric Moods
            </p>
            <h2
              className="mb-8 text-3xl font-medium tracking-[-0.03em] text-[#0C1016] sm:text-5xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Generative Flora
            </h2>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {FLORA_SERIES.map((item) => (
                <div
                  key={item.label}
                  className="overflow-hidden rounded-[24px] border border-black/[0.06] bg-white p-3 shadow-xs"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-[18px] bg-[#0C1016]">
                    <img
                      src={item.src}
                      alt={item.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                    />
                  </div>
                  <p className="px-2 pt-3 pb-1 text-xs font-medium tracking-wide text-[#5c616b]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Direct Creative Booking CTA */}
          <section className="rounded-[32px] border border-black/10 bg-white p-8 sm:p-12 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#707580]">
                Available for Tours, Releases &amp; Visual Direction
              </p>
              <h3
                className="text-2xl font-medium tracking-tight text-[#0C1016] sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Need custom 3D loops, VJ visuals, or key art?
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${CONTACT.email}?subject=Creative%20%2F%20VJ%20%26%203D%20Visuals%20Inquiry`}
                className="inline-flex items-center gap-3 rounded-full bg-[#0C1016] p-1.5 pl-5 text-[11px] font-medium uppercase tracking-[0.08em] text-white transition-transform duration-300 hover:scale-105"
              >
                <span>Book Creative Work</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1E232C] text-white">
                  <Mail size={13} />
                </span>
              </a>

              <a
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-black/15 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#0C1016] transition-colors hover:bg-[#F3F5F6]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight size={13} />
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
