export const CATEGORIES = [
  {
    slug: 'engineering',
    name: 'Engineering',
    description: 'Build products people rely on',
    matcher: /engineer|developer|software|frontend|front-end|backend|back-end|full.?stack|devops|sre|security/i,
  },
  {
    slug: 'design',
    name: 'Design',
    description: 'Shape how things look and feel',
    matcher: /design|ux|\bui\b|figma|brand/i,
  },
  {
    slug: 'data',
    name: 'Data & AI',
    description: 'Turn data into better decisions',
    matcher: /data|analyst|machine learning|\bml\b|\bai\b|scientist|nlp|analytics/i,
  },
  {
    slug: 'product',
    name: 'Product',
    description: 'Guide what gets built next',
    matcher: /product manager|product owner|product lead|roadmap|project manager/i,
  },
  {
    slug: 'marketing',
    name: 'Marketing',
    description: 'Grow the audience and the brand',
    matcher: /marketing|content|seo|copy|growth|social|strategist/i,
  },
];

export function categoryFilter(slug) {
  const category = CATEGORIES.find((item) => item.slug === slug);
  if (!category) return null;
  return {
    $or: [
      { title: category.matcher },
      { skills: category.matcher },
      { description: category.matcher },
    ],
  };
}
