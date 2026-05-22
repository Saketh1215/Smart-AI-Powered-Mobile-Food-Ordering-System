const menuItems = [
  // Burgers - 6 items
  { id: 'burger-classic', name: 'Classic Burger', description: 'Juicy beef patty with fresh lettuce, tomato, onion, and our signature sauce', price: 8.99, category: 'burgers', tags: ['bestseller'], isAvailable: true },
  { id: 'burger-bbq', name: 'BBQ Bacon Burger', description: 'Smoky BBQ sauce, crispy bacon, cheddar cheese, and onion rings', price: 11.49, category: 'burgers', tags: ['popular', 'bestseller'], isAvailable: true },
  { id: 'burger-spicy', name: 'Spicy Jalapeño Burger', description: 'Hot jalapeños, pepper jack cheese, and spicy mayo for heat lovers', price: 10.49, category: 'burgers', tags: ['spicy'], isAvailable: true },
  { id: 'burger-mushroom', name: 'Mushroom Swiss Burger', description: 'Sautéed mushrooms, melted Swiss cheese, and garlic aioli', price: 10.99, category: 'burgers', tags: ['popular'], isAvailable: true },
  { id: 'burger-double', name: 'Double Trouble Burger', description: 'Two beef patties, double cheese, special sauce, the ultimate feast', price: 14.99, category: 'burgers', tags: ['bestseller', 'sharing'], isAvailable: true },
  { id: 'burger-veggie', name: 'Veggie Delight Burger', description: 'Plant-based patty with avocado, sprouts, and tahini dressing', price: 9.99, category: 'burgers', tags: ['veg', 'healthy'], isAvailable: true },

  // Pizza - 5 items
  { id: 'pizza-margherita', name: 'Margherita Pizza', description: 'Fresh mozzarella, tomatoes, basil, and extra virgin olive oil', price: 12.99, category: 'pizza', tags: ['veg', 'bestseller'], isAvailable: true },
  { id: 'pizza-pepperoni', name: 'Pepperoni Pizza', description: 'Classic pepperoni, mozzarella cheese, and Italian herbs', price: 14.49, category: 'pizza', tags: ['popular', 'bestseller'], isAvailable: true },
  { id: 'pizza-bbq-chicken', name: 'BBQ Chicken Pizza', description: 'Grilled chicken, red onion, cilantro, and tangy BBQ sauce', price: 15.99, category: 'pizza', tags: ['popular'], isAvailable: true },
  { id: 'pizza-veggie', name: 'Veggie Supreme Pizza', description: 'Bell peppers, mushrooms, olives, onions, and tomato sauce', price: 13.99, category: 'pizza', tags: ['veg', 'healthy'], isAvailable: true },
  { id: 'pizza-four-cheese', name: 'Four Cheese Pizza', description: 'Mozzarella, gorgonzola, parmesan, and ricotta on a rich base', price: 16.99, category: 'pizza', tags: ['veg', 'premium'], isAvailable: true },

  // Drinks - 6 items
  { id: 'drink-cola', name: 'Classic Cola', description: 'Refreshing Coca-Cola served ice cold', price: 2.49, category: 'drinks', tags: ['bestseller'], isAvailable: true },
  { id: 'drink-lemonade', name: 'Fresh Lemonade', description: 'Hand-squeezed lemons with just the right amount of sweetness', price: 3.99, category: 'drinks', tags: ['fresh', 'healthy'], isAvailable: true },
  { id: 'drink-iced-tea', name: 'Iced Tea', description: 'Brewed black tea served over ice with a hint of lemon', price: 2.99, category: 'drinks', tags: ['refreshing'], isAvailable: true },
  { id: 'drink-milkshake', name: 'Chocolate Milkshake', description: 'Creamy chocolate ice cream blended with milk and topped with whipped cream', price: 5.49, category: 'drinks', tags: ['popular', 'bestseller'], isAvailable: true },
  { id: 'drink-water', name: 'Mineral Water', description: 'Pure natural mineral water from mountain springs', price: 1.99, category: 'drinks', tags: ['healthy', 'essential'], isAvailable: true },
  { id: 'drink-orange-juice', name: 'Fresh Orange Juice', description: 'Freshly squeezed orange juice, no added sugar', price: 4.49, category: 'drinks', tags: ['fresh', 'healthy', 'bestseller'], isAvailable: true },

  // Sides - 4 items
  { id: 'side-fries', name: 'Crispy French Fries', description: 'Golden crispy fries seasoned with sea salt', price: 3.99, category: 'sides', tags: ['bestseller', 'sharing'], isAvailable: true },
  { id: 'side-onion-rings', name: 'Onion Rings', description: 'Crispy battered onion rings with ranch dipping sauce', price: 4.99, category: 'sides', tags: ['popular'], isAvailable: true },
  { id: 'side-coleslaw', name: 'Creamy Coleslaw', description: 'Fresh cabbage and carrots in a creamy homemade dressing', price: 2.99, category: 'sides', tags: ['healthy', 'fresh'], isAvailable: true },
  { id: 'side-garlic-bread', name: 'Garlic Bread', description: 'Toasted bread with garlic butter and herbs', price: 3.49, category: 'sides', tags: ['popular'], isAvailable: true },

  // Desserts - 4 items
  { id: 'dessert-brownie', name: 'Chocolate Brownie', description: 'Rich fudgy brownie with walnuts and vanilla ice cream', price: 5.99, category: 'desserts', tags: ['bestseller', 'chocolate'], isAvailable: true },
  { id: 'dessert-cheesecake', name: 'New York Cheesecake', description: 'Creamy classic cheesecake with graham cracker crust and berry compote', price: 6.99, category: 'desserts', tags: ['popular', 'premium'], isAvailable: true },
  { id: 'dessert-ice-cream', name: 'Ice Cream Sundae', description: 'Three scoops of vanilla ice cream with chocolate sauce and whipped cream', price: 4.99, category: 'desserts', tags: ['bestseller'], isAvailable: true },
  { id: 'dessert-waffles', name: 'Belgian Waffles', description: 'Crispy waffles with fresh berries, maple syrup, and whipped cream', price: 7.49, category: 'desserts', tags: ['popular', 'premium', 'bestseller'], isAvailable: true },

  // Salads - 3 items
  { id: 'salad-caesar', name: 'Caesar Salad', description: 'Romaine lettuce, parmesan, croutons, and classic Caesar dressing', price: 8.99, category: 'salads', tags: ['healthy', 'bestseller'], isAvailable: true },
  { id: 'salad-greek', name: 'Greek Salad', description: 'Feta cheese, olives, cucumber, tomatoes, and oregano dressing', price: 9.49, category: 'salads', tags: ['healthy', 'veg'], isAvailable: true },
  { id: 'salad-house', name: 'House Salad', description: 'Mixed greens, cherry tomatoes, cucumber, and balsamic vinaigrette', price: 7.49, category: 'salads', tags: ['healthy', 'light'], isAvailable: true },
];

const categories = [
  { id: 'all', name: 'All' },
  { id: 'burgers', name: 'Burgers' },
  { id: 'pizza', name: 'Pizza' },
  { id: 'drinks', name: 'Drinks' },
  { id: 'sides', name: 'Sides' },
  { id: 'desserts', name: 'Desserts' },
  { id: 'salads', name: 'Salads' },
];

const featuredItems = menuItems.filter(item =>
  item.tags.includes('bestseller') || item.tags.includes('popular')
).slice(0, 3);

const getMenuItemsByCategory = (category) => {
  if (category === 'all') return menuItems;
  return menuItems.filter(item => item.category === category);
};

const findItemByName = (name) => {
  const lowerName = name.toLowerCase();
  return menuItems.find(item =>
    item.name.toLowerCase().includes(lowerName) ||
    lowerName.includes(item.name.toLowerCase())
  );
};

module.exports = {
  menuItems,
  categories,
  featuredItems,
  getMenuItemsByCategory,
  findItemByName,
};