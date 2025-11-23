<template>
  <div>
    <div class="top-row">
      <div class="title-container">
        <b-card no-body class="overflow-hidden head-card">
          <b-row no-gutters align-v="center">
            <b-col md="7">
              <b-card-body>
                <h3 @click="$router.push('/docs')" style="cursor: pointer">
                  Documentation
                </h3>
                <b-card-text>
                  <p>Data Science information, guidance, and best practice</p>
                </b-card-text>
              </b-card-body>
            </b-col>

            <b-col md="1"> </b-col>

            <b-col md="4">
              <div class="search-wrapper mt-2">
                <b-form-input
                  class="search"
                  type="search"
                  v-model="search"
                  placeholder="Search (⌘K)"
                  @focus="openSearchModal"
                />
                <span class="search-hint" @click="openSearchModal">
                  <kbd>⌘K</kbd>
                </span>
              </div>
            </b-col>
          </b-row>
        </b-card>
      </div>
    </div>

    <b-row class="d-flex" align-h="end">
      <b-col cols="12" md="7" lg="6" xl="5">
        <b-list-group
          v-if="searchResults.length && !showSearchModal"
          class="search-results flex-fill"
          style="position: absolute; background-color: white; z-index: 500"
        >
          <b-list-group-item
            v-for="r in searchResults.slice(0, 5)"
            :key="r.id"
            :to="'/knowledge-base/docs/' + r.urlPath"
            @click="search = ''"
          >
            <div class="d-flex flex-row">
              <i class="mx-2">{{ r.category }}: </i>
              <NuxtLink
                :to="'/knowledge-base/docs/' + r.urlPath"
                @click="search = ''"
                class="mx-2 align-middle"
              >
                <div>{{ r.title }}</div>
              </NuxtLink>
            </div>
          </b-list-group-item>
          <b-list-group-item
            v-if="searchResults.length > 5"
            class="view-all-item"
            @click="openSearchModal"
          >
            <div class="text-center text-primary">
              <strong>View all {{ searchResults.length }} results</strong>
            </div>
          </b-list-group-item>
        </b-list-group>
      </b-col>
    </b-row>

    <!-- Enhanced Search Modal -->
    <SearchModal
      :docs-data="docsData"
      :show.sync="showSearchModal"
    />

    <b-row>
      <b-col cols="12" md="4" lg="3">
        <!-- Make this nav collapse when the breakpoint is < md -->
        <b-row class="mt-3 mx-1">
          <div class="d-flex justify-content-between w-100">
            <div>
              <b-button
                v-b-toggle.collapse-1
                variant="outline-dark"
                class="d-md-none mx-1"
              >
                <span class="when-closed"
                  ><eva-icon
                    name="menu-outline"
                    fill="#000"
                    class="mr-2"
                  ></eva-icon
                ></span>
                <span class="when-open"
                  ><eva-icon
                    name="close-outline"
                    fill="#000"
                    class="mr-2"
                  ></eva-icon
                ></span>
                {{ currentDocument ? currentDocument.title : "Docs" }}
              </b-button>
            </div>
            <div>
              <b-button-toolbar
                v-b-toggle.collapse-1
                v-show="currentDocument && !currentDocument.isReadme"
                class="d-md-none"
              >
                <b-button-group class="mx-1">
                  <b-button
                    v-b-tooltip.hover
                    title="View on GitHub"
                    variant="outline-dark"
                    class=""
                    @click="openGithub"
                  >
                    <eva-icon name="github-outline"></eva-icon>
                  </b-button>
                </b-button-group>
              </b-button-toolbar>
            </div>
          </div>
        </b-row>

        <b-collapse id="collapse-1" class="d-md-block" v-if="!loadingNav">
          <b-nav vertical>
            <div v-for="category in categories" :key="category.id">
              <!-- Category (README) Link with separate expand/collapse icon -->
              <div class="category-item-wrapper">
                <span
                  v-if="category.documents.length > 0"
                  class="category-expand-icon"
                  @click.stop="toggleCategory(category)"
                >
                  <eva-icon
                    :name="isCategoryExpanded(category) ? 'chevron-down-outline' : 'chevron-right-outline'"
                    fill="#bd27b9"
                  ></eva-icon>
                </span>
                <b-nav-item
                  :to="'/docs/' + category.slug"
                  :active="isActiveCategory(category)"
                  class="category-item"
                >
                  {{ category.name }}
                </b-nav-item>
              </div>

              <!-- Documents within category (shown when expanded) -->
              <div v-if="isCategoryExpanded(category)" class="document-list">
                <b-nav-item
                  v-for="doc in category.documents"
                  :key="doc.id"
                  :to="'/docs/' + doc.urlPath"
                  :active="isActiveDocument(doc)"
                  class="document-item"
                >
                  {{ doc.title }}
                </b-nav-item>

                <!-- Subcategories (recursive support) -->
                <div v-for="subcat in category.subcategories" :key="subcat.id" class="subcategory">
                  <b-nav-item
                    :to="'/docs/' + subcat.slug"
                    :active="isActiveCategory(subcat)"
                    class="subcategory-item"
                  >
                    {{ subcat.name }}
                  </b-nav-item>
                  <!-- Could add recursive document rendering here for nested subcategories -->
                </div>
              </div>
            </div>
          </b-nav>
        </b-collapse>

        <div v-else>
          <b-skeleton width="65%" class="ml-2 mt-4"></b-skeleton>
          <b-skeleton width="35%" class="ml-2 mt-4"></b-skeleton>
          <b-skeleton width="20%" class="ml-2 mt-4"></b-skeleton>
          <b-skeleton width="70%" class="ml-2 mt-4"></b-skeleton>
        </div>
      </b-col>

      <b-col md="8" lg="9" fluid v-if="!loadingNav">
        <div id="collapse-1" class="d-md-block d-none d-md-block">
          <b-button-toolbar
            v-show="currentDocument && !currentDocument.isReadme"
            class="justify-content-end"
          >
            <b-button-group class="gh-button mx-1">
              <b-button
                v-b-tooltip.hover
                title="View on GitHub"
                variant="outline-dark"
                class="d-flex align-self-end"
                @click="openGithub"
              >
                <eva-icon name="github-outline"></eva-icon>
              </b-button>
            </b-button-group>
          </b-button-toolbar>
        </div>
        <nuxt-child class="mt-3 md-doc"></nuxt-child>
      </b-col>

      <b-col v-else>
        <b-skeleton width="65%" height="20%" class="mt-4"></b-skeleton>
        <b-skeleton width="95%" class="mt-4"></b-skeleton>
        <b-skeleton width="90%"></b-skeleton>
        <b-skeleton width="70%"></b-skeleton>
      </b-col>
    </b-row>
  </div>
</template>

<script>
export default {
  name: "Docs",
  watch: {
    $route(to) {
      this.findCurrentDocument();

      // Auto-expand category when navigating to it
      const pathMatch = to.params.pathMatch;
      if (pathMatch) {
        const segments = pathMatch.split('/').filter(s => s);
        if (segments.length > 0) {
          const categorySlug = segments[0];
          const category = this.categories.find(c => c.slug === categorySlug);
          if (category && !this.expandedCategories.has(category.id)) {
            this.expandedCategories.add(category.id);
            this.expandedCategories = new Set(this.expandedCategories);
          }
        }
      }
    },
  },

  data() {
    return {
      login: null,
      categories: [],
      docsData: null,
      expandedCategories: new Set(),
      loadingNav: true,
      search: "",
      currentDocument: null,
      showSearchModal: false,
    };
  },

  computed: {
    searchResults() {
      if (!this.search || !this.docsData) return [];

      // Use the search index from metadata if available
      if (this.docsData.metadata && this.docsData.metadata.searchIndex) {
        const query = this.search.toLowerCase();
        return this.docsData.metadata.searchIndex.filter(
          (item) =>
            item.title.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query) ||
            item.tags.some((tag) => tag.toLowerCase().includes(query))
        );
      }

      // Fallback to manual search
      const results = [];
      this.categories.forEach((category) => {
        if (category.readme && category.readme.title.toLowerCase().includes(this.search.toLowerCase())) {
          results.push(category.readme);
        }
        category.documents.forEach((doc) => {
          if (doc.title.toLowerCase().includes(this.search.toLowerCase())) {
            results.push(doc);
          }
        });
      });
      return results;
    },
  },

  methods: {
    openGithub() {
      if (!this.currentDocument) return;

      const githubUrl = `https://github.com/Public-Health-Scotland/technical-docs/blob/main/${this.currentDocument.path}`;
      window.open(githubUrl, "_blank");
    },

    toggleCategory(category) {
      if (this.expandedCategories.has(category.id)) {
        this.expandedCategories.delete(category.id);
      } else {
        this.expandedCategories.add(category.id);
      }
      // Force reactivity update
      this.expandedCategories = new Set(this.expandedCategories);
    },

    isCategoryExpanded(category) {
      return this.expandedCategories.has(category.id);
    },

    isActiveCategory(category) {
      // Check if current route matches this category's README
      const pathMatch = this.$route.params.pathMatch;
      if (!pathMatch) return false;

      const segments = pathMatch.split('/').filter(s => s);
      return segments.length === 1 && segments[0] === category.slug;
    },

    isActiveDocument(doc) {
      // Check if current route matches this document
      const pathMatch = this.$route.params.pathMatch;
      if (!pathMatch) return false;

      return pathMatch === doc.urlPath;
    },

    findCurrentDocument() {
      // Find and set the current document based on route
      const pathMatch = this.$route.params.pathMatch;
      if (!pathMatch) {
        this.currentDocument = null;
        return;
      }

      const segments = pathMatch.split('/').filter(s => s);

      for (const category of this.categories) {
        // Check if viewing category README
        if (segments.length === 1 && segments[0] === category.slug) {
          this.currentDocument = category.readme;
          return;
        }

        // Check documents in category
        for (const doc of category.documents) {
          if (doc.urlPath === pathMatch) {
            this.currentDocument = doc;
            return;
          }
        }
      }

      this.currentDocument = null;
    },

    openSearchModal() {
      this.showSearchModal = true;
      this.search = ''; // Clear the inline search when opening modal
    },

    handleKeyboardShortcut(event) {
      // Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        this.showSearchModal = !this.showSearchModal;
      }
    },
  },

  // asyncData runs during static generation AND on client navigation
  async asyncData({ $axios, payload }) {
    // During static generation, use the payload if provided
    if (payload && payload.docsData && payload.docsData.categories) {
      const categories = payload.docsData.categories.sort((a, b) => {
        if (a.name === "Glossary") return 1;
        if (b.name === "Glossary") return -1;
        return 0;
      });

      return {
        docsData: payload.docsData,
        categories,
        loadingNav: false,
      };
    }

    // If in static generation without payload, child will provide data
    // Return empty state to avoid blocking the build
    if (process.static && !payload) {
      return {
        docsData: null,
        categories: [],
        loadingNav: true,
      };
    }

    // Client-side navigation fallback (dev mode and browser navigation)
    try {
      const docsData = await $axios
        .get("/knowledge-base/docs.json")
        .catch(() =>
          $axios.get(
            "https://raw.githubusercontent.com/Public-Health-Scotland/technical-docs/main/dist/docs.json"
          )
        )
        .then((r) => r.data);

      if (!docsData || !docsData.categories) {
        // Return empty state rather than erroring - child routes may provide data
        return {
          docsData: null,
          categories: [],
          loadingNav: true,
        };
      }

      const categories = docsData.categories.sort((a, b) => {
        if (a.name === "Glossary") return 1;
        if (b.name === "Glossary") return -1;
        return 0;
      });

      return {
        docsData,
        categories,
        loadingNav: false,
      };
    } catch (error) {
      // Don't error - just return empty state for child routes to handle
      return {
        docsData: null,
        categories: [],
        loadingNav: true,
      };
    }
  },

  async mounted() {
    // If docsData wasn't loaded in asyncData (e.g., during static generation),
    // fetch it now on the client side
    if (!this.docsData || this.categories.length === 0) {
      try {
        const docsData = await this.$axios
          .get("/knowledge-base/docs.json")
          .then((r) => r.data);

        if (docsData && docsData.categories) {
          this.categories = docsData.categories.sort((a, b) => {
            if (a.name === "Glossary") return 1;
            if (b.name === "Glossary") return -1;
            return 0;
          });
          this.docsData = docsData;
          this.loadingNav = false;
        }
      } catch (error) {
        console.warn("Failed to load navigation data:", error.message);
      }
    }

    // Store in Vuex if available
    if (this.docsData) {
      this.$store?.commit?.("setDocsData", this.docsData);
    }

    // Auto-expand category if viewing a document within it
    const pathMatch = this.$route.params.pathMatch;
    if (pathMatch) {
      const segments = pathMatch.split('/').filter(s => s);
      if (segments.length > 0) {
        const categorySlug = segments[0];
        const category = this.categories.find(c => c.slug === categorySlug);
        if (category) {
          this.expandedCategories.add(category.id);
        }
      }
    }

    // Find current document for GitHub button
    this.findCurrentDocument();

    // Add keyboard shortcut listener
    window.addEventListener('keydown', this.handleKeyboardShortcut);
  },

  beforeDestroy() {
    // Remove keyboard shortcut listener
    window.removeEventListener('keydown', this.handleKeyboardShortcut);
  },
};
</script>

<style lang="scss">
.active {
  font-weight: bold;
}

.not-active {
  font-weight: normal;
}

.gh-button {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

a li {
  font-weight: 400;
}

.collapsed > .when-open,
.not-collapsed > .when-closed {
  display: none;
}

.search-results {
  box-shadow: 0px 4px 10px 0px rgba(220, 220, 220, 1);
}
@media (max-width: 767.98px) {
  .search-results {
    right: 15px;
    width: 95%;
  }
}

@media (min-width: 767.98px) {
  .search-results {
    margin-top: -33px;
    right: 15px;
  }
}

.md-doc h1 {
  font-size: 2rem;
  margin-bottom: 20px;
}
.md-doc h2 {
  font-size: 1.5rem;
}
.md-doc h3 {
  font-size: 1.25rem;
}
.md-doc h4 {
  font-size: 1rem;
}
.md-doc h5 {
  font-size: 0.875rem;
}
.md-doc h6 {
  font-size: 0.75rem;
}
.md-doc img {
  max-width: 100%;
}

/* External link styling */
.md-doc a[target="_blank"]::after {
  content: " ↗";
  font-size: 0.8em;
  vertical-align: super;
  color: #6c757d;
  margin-left: 2px;
}

.md-doc a[target="_blank"]:hover::after {
  color: #bd27b9;
}

/* Navigation styling */
.category-item-wrapper {
  display: flex;
  align-items: center;
  position: relative;
}

.category-expand-icon {
  position: absolute;
  left: -8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 4px;
  z-index: 10;
  transition: transform 0.2s ease;
}

.category-expand-icon:hover {
  transform: scale(1.1);
}

.category-item {
  font-weight: 500;
  flex: 1;
  padding-left: 20px !important;
}

.document-list {
  margin-left: 1rem;
}

.document-item {
  font-size: 0.9rem;
  padding-left: 1.5rem;
}

.subcategory {
  margin-left: 1rem;
}

.subcategory-item {
  font-style: italic;
}

/* Search Wrapper Styling */
.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-hint {
  position: absolute;
  right: 10px;
  pointer-events: auto;
  cursor: pointer;
}

.search-hint kbd {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-family: 'SFMono-Regular', 'Consolas', monospace;
  color: #6c757d;
  background: #f8f9fa;
  border: 1px solid #cbd2d9;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.search-hint:hover kbd {
  background: #e9ecef;
  border-color: #bd27b9;
  color: #bd27b9;
}

.view-all-item {
  cursor: pointer;
  background: #f8f9fa;
  border-top: 2px solid #e9ecef;
}

.view-all-item:hover {
  background: #e9ecef;
}
</style>
