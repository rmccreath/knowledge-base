<template>
  <div class="doc-content-wrapper">
    <div class="doc-content">
      <vue-markdown :source="source" toc></vue-markdown>
    </div>

    <!-- Floating Table of Contents -->
    <div v-if="tableOfContents.length > 0" class="toc-sidebar d-none d-xl-block">
      <div class="toc-sticky">
        <h6 class="toc-title">On this page</h6>
        <nav class="toc-nav">
          <a
            v-for="(heading, index) in tableOfContents"
            :key="index"
            :href="'#' + heading.id"
            :class="['toc-link', `toc-level-${heading.level}`]"
            @click.prevent="scrollToHeading(heading.id)"
          >
            {{ heading.text }}
          </a>
        </nav>

        <!-- Document Metadata -->
        <div v-if="document && !document.isReadme" class="doc-metadata">
          <div class="metadata-section">
            <h6 class="metadata-title">Document Information</h6>
            <div class="metadata-item">
              <span class="metadata-label">Created by:</span>
              <span class="metadata-value">{{ document.createdBy }}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Created:</span>
              <span class="metadata-value">{{ formattedCreatedDate }}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Last modified by:</span>
              <span class="metadata-value">{{ document.modifiedBy }}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Last modified:</span>
              <span class="metadata-value">{{ formattedModifiedDate }}</span>
            </div>
          </div>

          <!-- Raise an Issue Link -->
          <div class="issue-link-section">
            <a
              :href="githubIssueUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="issue-link"
            >
              <eva-icon name="alert-circle-outline" fill="#bd27b9"></eva-icon>
              <span>Raise an issue</span>
            </a>
          </div>

          <!-- Related Documents -->
          <div v-if="relatedDocs.length > 0" class="related-docs-section">
            <h6 class="metadata-title">Related Documents</h6>
            <div class="related-docs-list">
              <a
                v-for="(link, index) in relatedDocs"
                :key="index"
                :href="link.url"
                class="related-doc-link"
              >
                <eva-icon name="file-text-outline" fill="#6c757d" width="16" height="16"></eva-icon>
                <span>{{ link.text }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import VueMarkdown from "vue-markdown";

// Helper functions (extracted outside component for SSR compatibility)
function findDocument(categories, segments) {
  if (segments.length === 0) return null;

  const [categorySlug, ...remainingSegments] = segments;
  const category = categories.find(
    (c) => c.slug === categorySlug || c.id === categorySlug
  );

  if (!category) return null;

  // If no remaining segments, return the category README
  if (remainingSegments.length === 0) {
    return category.readme || {
      content: `# ${category.name}\n\nNo README available for this category.`,
    };
  }

  // Check if we're looking for a subcategory
  if (category.subcategories && category.subcategories.length > 0) {
    const subcategoryDoc = findDocument(category.subcategories, remainingSegments);
    if (subcategoryDoc) return subcategoryDoc;
  }

  // Otherwise, look for a document with matching slug
  const documentSlug = remainingSegments[0];
  const document = category.documents.find(
    (d) => d.slug === documentSlug || d.id.endsWith(`/${documentSlug}`)
  );

  return document || null;
}

function processMarkdownContent(source, document, routePath) {
  // First, prevent vue-markdown from adding header anchor links
  // We'll handle those ourselves in the TOC
  source = source.replace(/^(#{1,6})\s+(.+?)(\s*\{#[^}]+\})?$/gm, (match, hashes, title) => {
    return `${hashes} ${title}`;
  });

  // Process internal links
  source = source.replace(
    /(?<!\!)\[([^[\]]+)\]\(([^()]*)\)/g,
    (match, text, url) => {
      // Skip mailto links
      if (url.startsWith("mailto:")) {
        return match;
      }

      // Anchor links within same document
      // Preserve current document path to prevent navigation to root
      if (url.startsWith("#")) {
        return `[${text}](${routePath}${url})`;
      }

      // External links
      if (url.startsWith("http://") || url.startsWith("https://")) {
        return `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
      }

      // Internal links to other documents
      // Decode URL-encoded characters and remove .md extension
      const decodedUrl = decodeURIComponent(url);
      const filename = decodedUrl.replace(/\.md$/i, "");
      const slug = slugify(filename);
      const categorySlug = document.urlPath.split('/')[0];

      return `[${text}](/docs/${categorySlug}/${slug})`;
    }
  );

  // Fix image paths to use GitHub raw content URL
  source = source.replace(
    /!\[([^\]]*)\]\(([^)]+)\)/g,
    (match, alt, src) => {
      // If already absolute URL, leave it
      if (src.startsWith("http://") || src.startsWith("https://")) {
        return match;
      }

      const githubRawBase =
        "https://raw.githubusercontent.com/Public-Health-Scotland/technical-docs/main/";

      let imagePath = src;
      if (src.startsWith("./") || src.startsWith("../")) {
        imagePath = src.replace(/^\.\//, "");
      }

      const categoryPath = document.path.split('/')[0];
      return `![${alt}](${githubRawBase}${encodeURIComponent(categoryPath)}/${imagePath})`;
    }
  );

  return source;
}

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default {
  components: { VueMarkdown },

  watch: {
    '$route'(to, from) {
      // Scroll to top when navigating to a new document, unless there's a hash
      if (to.path !== from.path) {
        this.$nextTick(() => {
          if (!to.hash) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
    },
  },

  // asyncData runs during static generation
  async asyncData({ params, payload, $axios, route, store }) {
    // During static generation, use the payload
    if (payload && payload.document) {
      const document = payload.document;
      let source = document.content || '';

      // Process markdown
      source = processMarkdownContent(source, document, route.path);

      return {
        source,
        document,
        docsData: payload.docsData,
        loading: false,
      };
    }

    // Client-side navigation fallback
    try {
      // Try to get from store first
      let docsData = store && store.state.docsData ? store.state.docsData : null;

      // If not in store, fetch it
      if (!docsData) {
        docsData = await $axios
          .get("/knowledge-base/docs.json")
          .catch(() =>
            $axios.get(
              "https://raw.githubusercontent.com/Public-Health-Scotland/technical-docs/main/dist/docs.json"
            )
          )
          .then((r) => r.data);
      }

      if (!docsData) {
        return {
          source: "# Error\n\nError loading documentation. Please try again later.",
          docsData: null,
          loading: false,
        };
      }

      // Parse the catchall path
      const pathMatch = params.pathMatch;
      const segments = pathMatch ? pathMatch.split('/').filter(s => s) : [];

      if (segments.length === 0) {
        return {
          source: "# Documentation\n\nPlease select a category from the navigation.",
          docsData,
          loading: false,
        };
      }

      // Find the document
      const document = findDocument(docsData.categories, segments);

      if (document) {
        let source = document.content;
        source = processMarkdownContent(source, document, route.path);

        return {
          source,
          document,
          docsData,
          loading: false,
        };
      } else {
        return {
          source: `# Not Found\n\nThe requested document could not be found.\n\nPath: ${pathMatch}`,
          docsData,
          loading: false,
        };
      }
    } catch (error) {
      console.error("Error loading document:", error);
      return {
        source: "# Error\n\nError loading document. Please try again later.",
        docsData: null,
        loading: false,
      };
    }
  },

  data() {
    return {
      source: '',
      document: null,
      docsData: null,
      loading: true,
    };
  },

  computed: {
    tableOfContents() {
      if (!this.source) return [];

      const headings = [];
      const headingRegex = /^(#{2,3})\s+(.+)$/gm;
      let match;

      while ((match = headingRegex.exec(this.source)) !== null) {
        const level = match[1].length;
        const text = match[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'); // Remove links
        const id = this.slugify(text);

        headings.push({
          level,
          text,
          id,
        });
      }

      return headings;
    },

    formattedCreatedDate() {
      if (!this.document || !this.document.createdDate) return '';
      const date = new Date(this.document.createdDate);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    },

    formattedModifiedDate() {
      if (!this.document || !this.document.modifiedDate) return '';
      const date = new Date(this.document.modifiedDate);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    },

    githubIssueUrl() {
      if (!this.document) return '#';

      const title = `Issue with: ${this.document.title}`;
      const body = `## Document Information
- **Title:** ${this.document.title}
- **Path:** ${this.document.path}
- **URL:** ${typeof window !== 'undefined' ? window.location.href : ''}

## Issue Description
<!-- Please describe the issue you found with this document -->

`;

      const params = new URLSearchParams({
        title,
        body,
        labels: 'documentation'
      });

      return `https://github.com/Public-Health-Scotland/technical-docs/issues/new?${params.toString()}`;
    },

    relatedDocs() {
      if (!this.document || !this.document.links || !this.document.links.internal) {
        return [];
      }
      // Filter out internal section links (starting with #) and mailto links
      // Process URLs to use proper slugified format
      return this.document.links.internal
        .filter(link => {
          return link.url && !link.url.startsWith('#') && !link.url.startsWith('mailto:');
        })
        .map(link => {
          // Process the URL to convert from markdown format to proper route
          let processedUrl = link.url;

          // Skip external links
          if (processedUrl.startsWith('http://') || processedUrl.startsWith('https://')) {
            return { ...link, url: processedUrl };
          }

          // Decode URL-encoded characters and remove .md extension
          const decodedUrl = decodeURIComponent(processedUrl);
          const filename = decodedUrl.replace(/\.md$/i, '');
          const slug = this.slugify(filename);
          const categorySlug = this.document.urlPath.split('/')[0];

          // Convert to proper route format
          processedUrl = `/docs/${categorySlug}/${slug}`;

          return { ...link, url: processedUrl };
        });
    },
  },

  methods: {
    slugify(text) {
      return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
    },

    scrollToHeading(id) {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Update URL hash without triggering navigation - preserve current path
        const url = new URL(window.location);
        url.hash = id;
        window.history.replaceState(null, '', url.toString());
      }
    },
  },

  mounted() {
    // Scroll to top on initial load unless there's a hash
    if (!this.$route.hash) {
      window.scrollTo({ top: 0 });
    }
  },
};
</script>

<style scoped>
.doc-content-wrapper {
  display: flex;
  gap: 2rem;
  position: relative;
}

.doc-content {
  flex: 1;
  min-width: 0;
}

.toc-sidebar {
  width: 240px;
  flex-shrink: 0;
}

.toc-sticky {
  position: sticky;
  top: 20px;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.toc-title {
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: #495057;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.toc-nav {
  display: flex;
  flex-direction: column;
}

.toc-link {
  display: block;
  padding: 0.375rem 0;
  color: #6c757d;
  text-decoration: none;
  font-size: 0.875rem;
  line-height: 1.4;
  transition: color 0.2s ease;
  border-left: 2px solid transparent;
  padding-left: 0.75rem;
}

.toc-link:hover {
  color: #bd27b9;
  border-left-color: #bd27b9;
}

.toc-level-2 {
  font-weight: 500;
}

.toc-level-3 {
  padding-left: 1.5rem;
  font-size: 0.8125rem;
}

/* Hide TOC anchor links in content */
.toc-anchor-link {
  display: none;
}

/* Document Metadata Styling */
.doc-metadata {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.metadata-section {
  font-size: 0.8125rem;
}

.metadata-title {
  font-weight: 600;
  margin-bottom: 0.75rem;
  color: #495057;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.metadata-item {
  display: flex;
  flex-direction: column;
  margin-bottom: 0.5rem;
  line-height: 1.4;
}

.metadata-label {
  font-weight: 500;
  color: #6c757d;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.metadata-value {
  color: #495057;
  margin-top: 0.125rem;
}

/* Issue Link Styling */
.issue-link-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.issue-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  color: #bd27b9;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.issue-link:hover {
  background: #bd27b9;
  color: white;
  border-color: #bd27b9;
  text-decoration: none;
}

.issue-link:hover >>> svg {
  fill: white !important;
}

/* Related Documents Styling */
.related-docs-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e9ecef;
}

.related-docs-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.related-doc-link {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.375rem 0;
  color: #6c757d;
  text-decoration: none;
  font-size: 0.875rem;
  line-height: 1.4;
  transition: color 0.2s ease;
}

.related-doc-link:hover {
  color: #bd27b9;
  text-decoration: none;
}

.related-doc-link svg {
  flex-shrink: 0;
  margin-top: 0.125rem;
}
</style>
