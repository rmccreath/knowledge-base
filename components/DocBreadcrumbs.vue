<template>
  <b-breadcrumb v-if="breadcrumbs.length > 0" class="doc-breadcrumbs">
    <b-breadcrumb-item
      v-for="(crumb, index) in breadcrumbs"
      :key="index"
      :active="index === breadcrumbs.length - 1"
      :to="crumb.to"
    >
      <eva-icon
        v-if="crumb.icon"
        :name="crumb.icon"
        fill="currentColor"
        width="16"
        height="16"
        class="breadcrumb-icon"
      ></eva-icon>
      {{ crumb.text }}
    </b-breadcrumb-item>
  </b-breadcrumb>
</template>

<script>
export default {
  name: 'DocBreadcrumbs',
  props: {
    document: {
      type: Object,
      default: null
    },
    categories: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    breadcrumbs() {
      const crumbs = [];

      // Always add Home
      crumbs.push({
        text: 'Home',
        to: '/',
        icon: 'home-outline'
      });

      // Add Documentation root
      crumbs.push({
        text: 'Documentation',
        to: '/docs'
      });

      // If no document, we're at the docs index page
      if (!this.document) {
        return crumbs;
      }

      // Parse the document URL path to build breadcrumbs
      const pathSegments = this.document.urlPath.split('/').filter(s => s);

      if (pathSegments.length === 0) {
        return crumbs;
      }

      // Find the category
      const categorySlug = pathSegments[0];
      const category = this.categories.find(c => c.slug === categorySlug);

      if (category) {
        crumbs.push({
          text: category.name,
          to: `/docs/${category.slug}`
        });

        // If there are more segments, it's a document
        if (pathSegments.length > 1) {
          // Check if this is a subcategory or document
          const remainingPath = pathSegments.slice(1);

          // Try to find if it's a subcategory
          const subcategory = category.subcategories?.find(
            sc => sc.slug === remainingPath[0]
          );

          if (subcategory) {
            crumbs.push({
              text: subcategory.name,
              to: `/docs/${category.slug}/${subcategory.slug}`
            });

            // If there are more segments after subcategory, it's a document in subcategory
            if (remainingPath.length > 1) {
              crumbs.push({
                text: this.document.title,
                to: null // Current page, no link
              });
            }
          } else {
            // It's a document directly under category
            crumbs.push({
              text: this.document.title,
              to: null // Current page, no link
            });
          }
        }
      } else {
        // Fallback: just show the document title
        crumbs.push({
          text: this.document.title || 'Document',
          to: null
        });
      }

      return crumbs;
    }
  }
};
</script>

<style scoped>
.doc-breadcrumbs {
  background: #f8f9fa;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
}

.breadcrumb-icon {
  margin-right: 0.25rem;
  vertical-align: middle;
}

::v-deep .breadcrumb-item {
  display: flex;
  align-items: center;
}

::v-deep .breadcrumb-item a {
  color: #6c757d;
  text-decoration: none;
  transition: color 0.2s ease;
}

::v-deep .breadcrumb-item a:hover {
  color: #bd27b9;
  text-decoration: none;
}

::v-deep .breadcrumb-item.active {
  color: #495057;
  font-weight: 500;
}

::v-deep .breadcrumb-item + .breadcrumb-item::before {
  content: '›';
  color: #cbd2d9;
  padding: 0 0.5rem;
  font-size: 1rem;
}

/* Responsive */
@media (max-width: 767px) {
  .doc-breadcrumbs {
    padding: 0.5rem 0.75rem;
    font-size: 0.8125rem;
    margin-bottom: 1rem;
  }

  /* Show only last 2 breadcrumbs on mobile */
  ::v-deep .breadcrumb-item:not(:nth-last-child(-n+2)) {
    display: none;
  }

  ::v-deep .breadcrumb-item:nth-last-child(2)::before {
    content: '‹‹ ';
    padding-right: 0.25rem;
  }
}
</style>
