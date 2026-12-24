// The type values come from the 2021 version. The two menus and their prices come from
// the brief that Laboratoria gave the team.
export const CATEGORIES = [
  { type: 'BREAKFAST', label: 'Breakfast', menu: 'breakfast' },
  { type: 'LUNCHDINNER/HAMBURGERS', label: 'Burgers', menu: 'main' },
  { type: 'LUNCHDINNER/SNACKS', label: 'Sides', menu: 'main' },
  { type: 'LUNCHDINNER/DRINKS', label: 'Drinks', menu: 'main' },
];

export const MENUS = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'main', label: 'Lunch & dinner' },
];

export const categoryOf = (type) => CATEGORIES.find((c) => c.type === type) ?? CATEGORIES[1];

export const SAMPLE_PRODUCTS = [
  { id: 'p1', name: 'Americano', price: 5, type: 'BREAKFAST', art: 'americano' },
  { id: 'p2', name: 'Latte', price: 7, type: 'BREAKFAST', art: 'latte' },
  { id: 'p3', name: 'Ham & cheese toastie', price: 10, type: 'BREAKFAST', art: 'toastie' },
  { id: 'p4', name: 'Fresh fruit juice', price: 7, type: 'BREAKFAST', art: 'juice' },
  { id: 'p5', name: 'Classic burger', price: 10, type: 'LUNCHDINNER/HAMBURGERS', art: 'burger' },
  { id: 'p6', name: 'Double burger', price: 15, type: 'LUNCHDINNER/HAMBURGERS', art: 'double' },
  { id: 'p7', name: 'Fries', price: 5, type: 'LUNCHDINNER/SNACKS', art: 'fries' },
  { id: 'p8', name: 'Onion rings', price: 5, type: 'LUNCHDINNER/SNACKS', art: 'rings' },
  { id: 'p9', name: 'Water 500 ml', price: 5, type: 'LUNCHDINNER/DRINKS', art: 'water' },
  { id: 'p10', name: 'Water 750 ml', price: 7, type: 'LUNCHDINNER/DRINKS', art: 'waterLarge' },
  { id: 'p11', name: 'Soda 500 ml', price: 7, type: 'LUNCHDINNER/DRINKS', art: 'soda' },
  { id: 'p12', name: 'Soda 750 ml', price: 10, type: 'LUNCHDINNER/DRINKS', art: 'sodaLarge' },
];
