/**
 * Docs Redirect Middleware
 *
 * Handles URL redirects for backward compatibility
 * Redirects old query parameter URLs to new slug-based URLs
 *
 * Examples:
 * - /docs/Posit%20Infrastructure → /docs/posit-infrastructure
 * - /docs/posit-infrastructure?doc=FAQs.md → /docs/posit-infrastructure/faqs
 * - /docs/Posit%20Infrastructure?doc=Best%20Practice.md → /docs/posit-infrastructure/best-practice
 */

export default function ({ route, redirect }) {
  // Only process docs routes
  if (!route.path.startsWith('/docs')) {
    return;
  }

  // For catchall route, path is in pathMatch parameter
  const pathMatch = route.params.pathMatch || '';
  const queryDoc = route.query.doc;

  // Helper function to slugify strings
  const slugify = (str) => {
    return str
      .toLowerCase()
      .trim()
      .replace(/%20/g, '-')
      .replace(/\s+/g, '-')
      .replace(/[^\w-]/g, '')
      .replace(/^-+|-+$/g, '');
  };

  // Map of old category names to new slugs for direct mapping
  const categoryMappings = {
    'Posit Infrastructure': 'posit-infrastructure',
    'Posit%20Infrastructure': 'posit-infrastructure',
    'Version Control': 'version-control',
    'Version%20Control': 'version-control',
    'Information Sharing': 'information-sharing',
    'Information%20Sharing': 'information-sharing',
    'Python': 'python',
    'R': 'r',
    'Glossary': 'glossary'
  };

  // Parse the path - for catchall route like /docs/posit-infrastructure?doc=FAQs.md
  // pathMatch will be "posit-infrastructure"
  const segments = pathMatch.split('/').filter(s => s);
  const categoryPath = segments[0] || '';

  // Handle old URLs with category names that need mapping or contain spaces
  if (categoryPath && (categoryMappings[categoryPath] || categoryPath.includes(' ') || categoryPath.includes('%20'))) {
    const categorySlug = categoryMappings[categoryPath] || slugify(categoryPath);

    // If there's a query parameter with a document, redirect to slug-based URL
    if (queryDoc) {
      const docSlug = slugify(queryDoc.replace(/\.md$/i, ''));
      return redirect(301, `/docs/${categorySlug}/${docSlug}`);
    }

    // Otherwise just redirect the category
    return redirect(301, `/docs/${categorySlug}`);
  }

  // Handle query parameter URLs (even with already-slugified categories)
  // Redirect /docs/category?doc=filename.md → /docs/category/filename
  if (categoryPath && queryDoc) {
    const docSlug = slugify(queryDoc.replace(/\.md$/i, ''));
    return redirect(301, `/docs/${categoryPath}/${docSlug}`);
  }

  // No redirect needed
}
