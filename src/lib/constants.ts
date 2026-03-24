export const CROP_TYPES = [
  'tomato', 'onion', 'potato', 'rice', 'millet',
  'corn', 'peanut', 'cassava', 'carrot', 'cabbage',
  'pepper', 'eggplant', 'okra', 'watermelon', 'mango',
] as const;

export const CROP_LABELS: Record<string, { fr: string; wo: string }> = {
  tomato:     { fr: 'Tomate',          wo: 'Tamaate' },
  onion:      { fr: 'Oignon',          wo: 'Soble' },
  potato:     { fr: 'Pomme de terre',  wo: 'Pombiteer' },
  rice:       { fr: 'Riz',             wo: 'Ceeb' },
  millet:     { fr: 'Mil',             wo: 'Dugub' },
  corn:       { fr: 'Mais',            wo: 'Mboq' },
  peanut:     { fr: 'Arachide',        wo: 'Gerte' },
  cassava:    { fr: 'Manioc',          wo: 'Maniok' },
  carrot:     { fr: 'Carotte',         wo: 'Karot' },
  cabbage:    { fr: 'Chou',            wo: 'Su' },
  pepper:     { fr: 'Piment',          wo: 'Kani' },
  eggplant:   { fr: 'Aubergine',       wo: 'Batansu' },
  okra:       { fr: 'Gombo',           wo: 'Kanja' },
  watermelon: { fr: 'Pasteque',        wo: 'Xaal' },
  mango:      { fr: 'Mangue',          wo: 'Mango' },
};

export const LOCATIONS = [
  'Dakar', 'Thies', 'Saint-Louis', 'Kaolack', 'Ziguinchor',
  'Tambacounda', 'Louga', 'Fatick', 'Kolda', 'Matam',
  'Diourbel', 'Kaffrine', 'Kedougou', 'Sedhiou',
] as const;

export const UNITS = ['kg', 'tonne', 'sac', 'panier'] as const;

export const ORDER_STATUSES = ['pending', 'confirmed', 'rejected', 'delivered', 'cancelled'] as const;

export const MARKETS = [
  'Marche Sandaga', 'Marche Thiaroye', 'Marche Castor',
  'Marche Central Thies', 'Marche Saint-Louis', 'Marche Kaolack',
] as const;
