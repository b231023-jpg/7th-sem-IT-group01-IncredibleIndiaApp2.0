import { motion, useReducedMotion } from 'framer-motion';

export default function EmptyState({ icon: Icon, title, description, action }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center rounded-card border border-dashed border-stone bg-white/50 px-6 py-16 text-center dark:border-white/15 dark:bg-white/[0.02]"
    >
      {Icon && <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-control bg-ivory text-charcoal-700 dark:bg-white/10 dark:text-sage-200"><Icon size={25} /></div>}
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-sm leading-6 text-charcoal-800/80 dark:text-ivory/80">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </motion.div>
  );
}
