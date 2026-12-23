// The four drinks the hero cycles through. Each id is a menu item (its price comes from there) with a --drink-<id> colour token.
// `word` is the name in two lines, set huge behind the cup.
// `foot` is where the cup's base sits in its photo, in % from the top, so every cup sits at the same height.
// Mocha and tonic lead because their cup photos match the drinks.
export const drinks = [
  { id: 'mocha', name: 'Velvet Mocha', word: ['Velvet', 'Mocha'], note: 'Dark chocolate and whipped cream', foot: 90.3 },
  { id: 'tonic', name: 'Espresso Tonic', word: ['Espresso', 'Tonic'], note: 'Espresso over tonic, orange twist', foot: 92.9 },
  { id: 'nitro', name: 'Nitro Cold Brew', word: ['Nitro', 'Cold Brew'], note: '18-hour steep, Ethiopia Guji', foot: 90.9 },
  { id: 'oat-latte', name: 'Iced Oat Latte', word: ['Iced Oat', 'Latte'], note: 'Double ristretto over oat milk', foot: 94.1 },
]
