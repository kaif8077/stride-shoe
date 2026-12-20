const rows = [
  ["p01", "NORTH", "Sage Runner", "Running", "Sage / Ivory", 2499, 3499],
  ["p02", "FORMA", "Court Classic", "Lifestyle", "Cream / Black", 1899, 2699],
  ["p03", "NORTH", "Night Shift", "Running", "Charcoal", 2999, 3999],
  ["p04", "FORMA", "Cloud 90", "Lifestyle", "White / Grey", 2799, 3499],
  ["p05", "FIELD", "Terra Low", "Lifestyle", "Rust / Cream", 899, 1499],
  ["p06", "NORTH", "Olive Pace", "Running", "Olive / Sand", 2699, 3799],
  ["p07", "FORMA", "Baseline", "Court", "Navy / White", 1999, 2999],
  ["p08", "FIELD", "Dune Trail", "Trail", "Sand / Bone", 3499, 4999],
  ["p09", "NORTH", "Skyline", "Running", "Sky Blue", 2299, 3299],
  ["p10", "FORMA", "Rally 84", "Court", "Burgundy / Ivory", 2499, 3499],
  ["p11", "FIELD", "Cocoa Suede", "Lifestyle", "Chocolate", 749, 1299],
  ["p12", "NORTH", "Pulse One", "Running", "White / Orange", 3299, 4499],
];
export const products = rows.map(
  ([id, brand, name, category, color, price, mrp], index) => ({
    id,
    brand,
    name,
    category,
    color,
    price,
    mrp,
    image: index,
    sizes: [6, 7, 8, 9, 10, 11],
    discount: Math.round(((mrp - price) / mrp) * 100),
  }),
);
export const categories = ["All", "Lifestyle", "Running", "Court", "Trail"];
export const getProduct = (id) => products.find((p) => p.id === id);
