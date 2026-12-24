import type { ImageSourcePropType } from 'react-native';

export type Ingredient = { title: string; icon: string; amount: string };
export type Recipe = {
  name: string;
  emoji: string;
  image?: ImageSourcePropType; // add your photo here
  contains: string[];
  pantry: string;
  items: Ingredient[];
  steps: { title: string; text: string }[];
};

const item = (title: string, icon: string, amount: string) => ({ title, icon, amount });
const step = (title: string, text: string) => ({ title, text });

export const RECIPES: Recipe[] = [
  {
    name: 'Chicken Pork Adobo',
    emoji: '🍲',
    image: require('../../assets/recipe/meat/adobo.jpg'),
    contains: ['pork', 'chicken', 'soy'],
    pantry: 'soy sauce, vinegar, garlic, bay leaves, oil',
    items: [item('SALT / ASIN', '🧂', '5.5g'), item('PAMINTA / PEPPER', '🫙', '3.2g'), item('PORK / BABOY', '🥩', '450g'), item('CHICKEN / MANOK', '🍗', '380g')],
    steps: [
      step('Prepare', 'Cut the meat. Ready 1/4 cup soy sauce, 1/4 cup vinegar, garlic, 3 bay leaves, 1 cup water and oil.'),
      step('Marinate', 'Mix meat, soy sauce, half the garlic and pepper. Chill for 30 minutes and keep the marinade.'),
      step('Brown', 'Fry the remaining garlic, then brown the meat. Set the chicken aside in the fridge.'),
      step('Simmer', 'Add marinade, water and bay leaves to the pork. Boil, then simmer covered for 20 minutes. Add chicken and simmer 25 minutes.'),
      step('Finish', 'Add vinegar and boil 2 minutes without stirring. Reduce the sauce, taste, and add salt if needed.'),
    ],
  },
  {
    name: 'Pork Sinigang',
    emoji: '🥘',
    contains: ['pork'],
    pantry: 'onion, water, fish sauce',
    items: [item('PORK / BABOY', '🥩', '500g'), item('SAMPALOK MIX', '🫛', '1 pack'), item('KAMATIS / TOMATO', '🍅', '2 pcs'), item('KANGKONG', '🥬', '1 bundle')],
    steps: [
      step('Boil the pork', 'Put pork, onion and tomatoes in about 6 cups of water. Boil and skim off the foam.'),
      step('Tenderize', 'Cover and simmer for 45 to 60 minutes, until the pork is tender.'),
      step('Sour it', 'Stir in the sampalok mix a little at a time. Season with fish sauce.'),
      step('Add greens', 'Add kangkong, cook for 1 minute, then serve hot.'),
    ],
  },
  {
    name: 'Chicken Tinola',
    emoji: '🍜',
    contains: ['chicken'],
    pantry: 'garlic, onion, oil, fish sauce, water',
    items: [item('CHICKEN / MANOK', '🍗', '500g'), item('LUYA / GINGER', '🫚', '1 thumb'), item('PAPAYA (GREEN)', '🥭', '1 small'), item('MALUNGGAY', '🌿', '1 cup')],
    steps: [
      step('Sauté', 'Fry garlic, onion and sliced ginger in a little oil.'),
      step('Brown', 'Add the chicken and fish sauce. Cook for 5 minutes.'),
      step('Simmer', 'Add 5 cups of water. Cover and simmer for 30 minutes.'),
      step('Finish', 'Add papaya and cook until soft and the chicken is fully cooked. Stir in malunggay and serve.'),
    ],
  },
  { name: 'Bicol Express', emoji: '🌶️', contains: ['pork', 'seafood'], pantry: 'shrimp paste, garlic, onion',
    items: [item('PORK / BABOY', '🥩', '400g'), item('SILI / CHILI', '🌶️', '10 pcs'), item('GATA / COCONUT MILK', '🥥', '2 cups'), item('LUYA / GINGER', '🫚', '1 thumb')],
    steps: [step('Sauté', 'Fry garlic, onion, ginger and pork until browned.'), step('Simmer', 'Add shrimp paste and coconut milk. Simmer until the pork is tender.'), step('Finish', 'Add chilies and cook until the sauce thickens.')] },
  { name: 'Chicken Inasal', emoji: '🍗', contains: ['chicken'], pantry: 'calamansi, vinegar, garlic, annatto oil',
    items: [item('CHICKEN / MANOK', '🍗', '500g'), item('TANGLAD / LEMONGRASS', '🌾', '2 stalks'), item('LUYA / GINGER', '🫚', '1 thumb'), item('SALT / ASIN', '🧂', '5.5g')],
    steps: [step('Marinate', 'Marinate the chicken with the aromatics, calamansi and vinegar in the fridge for 2 hours.'), step('Grill', 'Grill, basting with annatto oil, until fully cooked.')] },
  { name: 'Pinakbet', emoji: '🥗', contains: ['seafood'], pantry: 'bagoong, garlic, onion',
    items: [item('KALABASA / SQUASH', '🎃', '1 slice'), item('SITAW / BEANS', '🫛', '1 bundle'), item('TALONG / EGGPLANT', '🍆', '2 pcs'), item('KAMATIS / TOMATO', '🍅', '2 pcs')],
    steps: [step('Sauté', 'Fry garlic, onion and tomatoes, then add bagoong.'), step('Cook', 'Add squash and a little water. Add the other vegetables and cook until tender.')] },
  { name: 'Tortang Talong', emoji: '🍆', contains: ['egg'], pantry: 'oil, pepper',
    items: [item('TALONG / EGGPLANT', '🍆', '3 pcs'), item('ITLOG / EGG', '🥚', '3 pcs'), item('SALT / ASIN', '🧂', '3g')],
    steps: [step('Roast', 'Roast the eggplants until soft, then peel.'), step('Fry', 'Flatten, dip in salted beaten egg and fry until the egg is fully cooked.')] },
];