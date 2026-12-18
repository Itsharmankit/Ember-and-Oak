const ease = [0.22, 1, 0.36, 1]

// Children fade up one after another when their group enters view (the grids' share of the page's one reveal).
export const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } }
export const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }
