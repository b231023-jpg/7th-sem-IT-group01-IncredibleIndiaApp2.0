import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';

const asset = (file) => `${import.meta.env.BASE_URL}videos/hero/${file}`;

export default function CinematicHero() {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [motionRequested, setMotionRequested] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);

  const poster = asset(isMobile ? 'india-hero-poster-mobile.webp' : 'india-hero-poster.webp');
  const primarySource = asset(isMobile ? 'india-hero-mobile.mp4' : 'india-hero.webm');
  const primaryType = isMobile ? 'video/mp4' : 'video/webm';
  const fallbackSource = asset('india-hero-desktop.mp4');
  const showVideo = !mediaFailed && (!reducedMotion || motionRequested);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const onChange = (event) => setIsMobile(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReducedMotion(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !showVideo) {
      video?.pause();
      return;
    }

    video.play().catch(() => setPlaying(false));
  }, [showVideo, primarySource, isMobile]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = muted;
  }, [muted, primarySource]);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video || mediaFailed) return;

    if (video.paused) {
      setMotionRequested(true);
      try {
        await video.play();
      } catch {
        setPlaying(false);
      }
    } else {
      video.pause();
    }
  }

  function toggleMute() {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (videoRef.current) videoRef.current.muted = nextMuted;
  }

  return (
    <section
      id="discover"
      style={{ marginTop: 'calc(var(--navbar-height, 68px) * -1)' }}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-brand-950"
    >
      <div className="absolute inset-0">
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            showVideo ? 'opacity-100' : 'opacity-0'
          }`}
          autoPlay={!reducedMotion}
          muted={muted}
          loop
          playsInline
          preload={reducedMotion && !motionRequested ? 'none' : 'metadata'}
          poster={poster}
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          controlsList="nodownload nofullscreen noremoteplayback"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setMediaFailed(true);
            setPlaying(false);
          }}
        >
          <source src={primarySource} type={primaryType} />
          <source src={fallbackSource} type="video/mp4" />
        </video>
        <div className="pointer-events-none absolute inset-0 bg-brand-950/30 sm:bg-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-950/55 to-brand-950/45 sm:via-brand-950/45 sm:to-brand-950/10" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/90 via-transparent to-black/45" />
      </div>

      <div className="hero-content relative mx-auto w-full max-w-7xl px-4 pb-32 pt-28 sm:px-6 sm:pb-28 lg:px-8 lg:pb-24">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl text-white"
        >
          <span className="hero-eyebrow chip !border-white/25 !bg-white/10 !text-brass-200 backdrop-blur-sm">
            <Sparkles size={13} aria-hidden="true" /> {t('home.heroEyebrow')}
          </span>
          <h1 className="hero-title mt-5 whitespace-pre-line font-display text-4xl font-semibold leading-[1.04] sm:text-6xl lg:text-7xl">
            {t('home.heroTitle')}
          </h1>
          <p className="hero-subtitle mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            {t('home.heroSubtitle')}
          </p>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="hero-actions mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <Link to="/planner" className="hero-primary btn-primary !px-7 !py-3.5 !text-base shadow-lg shadow-black/20">
              <Sparkles size={16} aria-hidden="true" />
              {t('home.ctaPlan')}
              <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
            </Link>
            <Link to="/explore" className="hero-secondary btn-ghost !px-7 !py-3.5 !text-base !text-white hover:!bg-white/10">
              {t('home.ctaExplore')}
            </Link>
          </motion.div>

          <Link
            to="/planner"
            className="hero-companion mt-5 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-white/10">
              <Sparkles size={13} aria-hidden="true" />
            </span>
            {t('home.aiCompanion')}
            <ArrowRight size={14} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>

      {!reducedMotion && (
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute bottom-24 left-1/2 hidden -translate-x-1/2 text-white/60 sm:block"
          aria-hidden="true"
        >
          <ChevronDown size={22} />
        </motion.div>
      )}

      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 pe-16 sm:bottom-6 sm:left-6 sm:right-6 sm:pe-20 lg:left-8 lg:right-8">
        <a
          href={asset('ATTRIBUTION.md')}
          target="_blank"
          rel="noreferrer"
          title={t('home.footageCreditsTitle')}
          className="max-w-[58%] text-[11px] leading-relaxed text-white/80 underline-offset-4 transition-colors hover:text-white hover:underline sm:text-xs"
        >
          {t('home.footageCredit')}
        </a>

        <div className="flex shrink-0 items-center gap-2">
          {mediaFailed ? (
            <span role="status" className="rounded-full bg-black/35 px-3 py-2 text-[11px] text-white/80 backdrop-blur-sm">
              {t('home.videoUnavailable')}
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? t('home.unmuteVideo') : t('home.muteVideo')}
                aria-pressed={!muted}
                title={muted ? t('home.unmuteVideo') : t('home.muteVideo')}
                className="media-control"
              >
                {muted ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={playing ? t('home.pauseVideo') : t('home.playVideo')}
                title={playing ? t('home.pauseVideo') : t('home.playVideo')}
                className="media-control"
              >
                {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
