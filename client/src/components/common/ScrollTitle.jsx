import { useMemo, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1];
const WORD_DURATION = 0.95;
const WORD_STAGGER = 0.046;

const MOTION_TAGS = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
};

/**
 * Word-by-word masked heading reveal.
 *
 * The heading keeps its semantic element and text. Screen readers get the
 * complete title through aria-label while the animated word spans are hidden.
 * Non-string children (icons, linked words) keep their structure and fall back
 * to a single-block reveal; the same happens for scripts without word spaces.
 */
export default function ScrollTitle({ as = 'h2', children, className = '', ...rest }) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const Tag = MOTION_TAGS[as] || motion.h2;
  const plainText = typeof children === 'string' ? children : null;
  const preserveLineBreaks = Boolean(rest.preserveLineBreaks) || className.includes('whitespace-pre-line');
  const noWordSplitting = resolveLanguage().match(/^(zh|ja|th|lo|my|km)/);

  const parts = useMemo(() => {
    if (!plainText || noWordSplitting) return null;
    let wordIndex = 0;
    return plainText.split(/(\s+)/).filter(Boolean).map((part) => {
      const space = /^\s+$/.test(part);
      const delay = space ? 0 : wordIndex * WORD_STAGGER;
      if (!space) wordIndex += 1;
      return { part, space, delay };
    });
  }, [plainText, noWordSplitting]);

  if (reducedMotion) {
    return (
      <Tag ref={ref} className={className} {...withoutPrivateProps(rest)}>
        {children}
      </Tag>
    );
  }

  if (!parts) {
    return (
      <Tag
        ref={ref}
        className={className}
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
        transition={{ duration: 0.7, ease: EASE }}
        {...withoutPrivateProps(rest)}
      >
        {children}
      </Tag>
    );
  }

  return (
    <Tag
      ref={ref}
      className={className}
      aria-label={plainText.replace(/\s+/g, ' ').trim()}
      data-scroll-title=""
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
      transition={{ duration: 0.7, ease: EASE }}
      {...withoutPrivateProps(rest)}
    >
      {parts.map(({ part, space, delay }, index) => {
        if (space) {
          if (preserveLineBreaks && part.includes('\n')) {
            return <br key={`break-${index}`} aria-hidden="true" />;
          }
          return <span key={`space-${index}`}> </span>;
        }

        return (
          <span
            key={`word-${index}`}
            className="-mb-[0.2em] -mt-[0.12em] inline-block overflow-hidden pb-[0.2em] pt-[0.12em] align-bottom"
            aria-hidden="true"
            data-scroll-word=""
            data-delay={Math.round(delay * 1000)}
            data-duration={Math.round(WORD_DURATION * 1000)}
          >
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: '115%', opacity: 0 }}
              animate={inView ? { y: '0%', opacity: 1 } : { y: '115%', opacity: 0 }}
              transition={{ duration: WORD_DURATION, delay, ease: EASE }}
            >
              {part}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}

function resolveLanguage() {
  if (typeof document === 'undefined') return 'en';
  return document.documentElement.lang || 'en';
}

function withoutPrivateProps(props) {
  const { preserveLineBreaks: _preserveLineBreaks, ...publicProps } = props;
  return publicProps;
}
