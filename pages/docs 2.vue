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
              <b-form-input
                class="search mt-2"
                type="search"
                v-model="search"
                placeholder="Search"
              />
            </b-col>
          </b-row>
        </b-card>
      </div>
    </div>

    <b-row class="d-flex" align-h="end">
      <b-col cols="12" md="7" lg="6" xl="5">
        <b-list-group
          v-if="searchResults.length"
          class="search-results flex-fill"
          style="position: absolute; background-color: white; z-index: 500"
        >
          <b-list-group-item
            v-for="r in searchResults"
            :key="r.name"
            :to="{
              path: '/docs/' + r.path.split('/')[0],
              query: { doc: r.name },
            }"
            @click="search = ''"
          >
            <div class="d-flex flex-row">
              <i class="mx-2">{{ r.path.split("/")[0] }}: </i>
              <NuxtLink
                :to="{
                  path: '/docs/' + r.path.split('/')[0],
                  query: { doc: r.name },
                }"
                @click="search = ''"
                class="mx-2 align-middle"
              >
                <div>{{ r.name.split(".")[0] }}</div>
              </NuxtLink>
            </div>
          </b-list-group-item>
        </b-list-group>
      </b-col>
    </b-row>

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
                {{ selectedDoc.name || "Docs" }}
              </b-button>
            </div>
            <div>
              <b-button-toolbar
                v-b-toggle.collapse-1
                v-show="$route.query.doc && $route.query.doc != 'README.md'"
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
              <!-- Category (README) Link -->
              <b-nav-item
                :to="'/knowledge-base/docs/' + category.slug"
                :active="isActiveCategory(category)"
                @click="toggleCategory(category)"
                class="category-item"
              >
                {{ category.name }}
                <eva-icon
                  v-if="category.documents.length > 0"
                  :name="isCategoryExpanded(category) ? 'chevron-down-outline' : 'chevron-right-outline'"
                  fill="#bd27b9"
                ></eva-icon>
              </b-nav-item>

              <!-- Documents within category (shown when expanded) -->
              <div v-if="isCategoryExpanded(category)" class="document-list">
                <b-nav-item
                  v-for="doc in category.documents"
                  :key="doc.id"
                  :to="'/knowledge-base/docs/' + doc.urlPath"
                  :active="isActiveDocument(doc)"
                  class="document-item"
                >
                  {{ doc.title }}
                </b-nav-item>

                <!-- Subcategories (recursive support) -->
                <div v-for="subcat in category.subcategories" :key="subcat.id" class="subcategory">
                  <b-nav-item
                    :to="'/knowledge-base/docs/' + subcat.slug"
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
            v-show="$route.query.doc && $route.query.doc != 'README.md'"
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
    $route() {},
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
    };
  },

  computed: {
    searchResults() {
      if (!this.search) return [];

      let subdocs = this.docs.map((d) => d.children).flat();

      let results = subdocs.filter((d) =>
        d.name.toLowerCase().includes(this.search.toLowerCase())
      );

      return results;
    },
  },

  methods: {
    openGithub() {
      let link = this.selectedDoc.children.find(
        (d) => d.name == this.$route.query.doc
      );

      window.open(link.html_url, "_blank");
    },
  },

  async created() {
    // Phase 1: Fetch compiled documentation JSON instead of GitHub API
    try {
      // Fetch docs.json from the technical-docs repository
      // This URL should be updated based on where docs.json is hosted
      const docsData = await this.$axios
        .get("https://raw.githubusercontent.com/Public-Health-Scotland/technical-docs/main/dist/docs.json")
        .then((r) => r.data)
        .catch((error) => {
          console.error("Failed to fetch docs.json:", error);
          // TODO: Implement fallback to GitHub API if needed
          throw error;
        });

      // Transform the JSON structure to match the existing component expectations
      this.docs = docsData.categories.map((category) => {
        return {
          name: category.name,
          path: category.slug,
          _path: category.slug,
          type: "dir",
          children: category.documents.map((doc) => {
            return {
              name: doc.title + ".md", // Keep .md extension for compatibility
              path: category.slug + "/" + doc.slug,
              _path: category.slug + "_" + doc.slug,
              slug: doc.slug,
              title: doc.title,
              description: doc.description,
              content: doc.content,
              metadata: {
                author: doc.author,
                lastModified: doc.lastModified,
                tags: doc.tags,
                status: doc.status,
                version: doc.version,
              },
              // GitHub URL construction for "View on GitHub" button
              html_url: `https://github.com/Public-Health-Scotland/technical-docs/blob/main/${doc.path}`,
            };
          }),
        };
      });

      // Sort glossary to the end
      this.docs.sort((a, b) => {
        if (a.name == "Glossary") return 1;
        if (b.name == "Glossary") return -1;
        return 0;
      });

      // Store full doc data for search and other features
      this.$store?.commit?.("setDocsData", docsData);

      // Set selectedDoc based on current route
      // This controls which category's children are displayed in navigation
      if (this.$route.params.doc) {
        // Route params like /docs/posit-infrastructure
        const categorySlug = this.$route.params.doc;
        const category = this.docs.find((d) => d.path === categorySlug || d._path === categorySlug);

        if (category) {
          this.selectedDoc = category;
        } else {
          // Default to first category if no match
          this.selectedDoc = this.docs[0] || {};
        }
      } else {
        // No route param - default to first category
        this.selectedDoc = this.docs[0] || {};
      }

      this.loadingNav = false;
    } catch (error) {
      console.error("Error loading documentation:", error);
      this.loadingNav = false;
      // TODO: Show error message to user
    }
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
</style>
