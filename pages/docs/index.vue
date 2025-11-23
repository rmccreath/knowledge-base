<template>
  <div class="docs-home">
    <!-- Breadcrumb Navigation -->
    <DocBreadcrumbs
      v-if="docsData && docsData.categories"
      :document="null"
      :categories="docsData.categories"
    />

    <!-- Hero Section -->
    <b-card class="hero-section mb-4">
      <b-row align-v="center">
        <b-col md="8">
          <h1 class="hero-title">Data Science Knowledge Base</h1>
          <p class="hero-description">
            Technical documentation, guidance, and best practices for Public Health Scotland's
            data science and technical teams. Explore our comprehensive collection of resources
            covering Posit Infrastructure, Python, R, Version Control, and more.
          </p>
          <div class="hero-stats">
            <div class="stat-item">
              <strong>{{ totalDocuments }}</strong>
              <span>Documents</span>
            </div>
            <div class="stat-item">
              <strong>{{ categories.length }}</strong>
              <span>Categories</span>
            </div>
            <div class="stat-item">
              <strong>{{ recentUpdatesCount }}</strong>
              <span>Recent Updates</span>
            </div>
          </div>
        </b-col>
        <b-col md="4" class="text-center">
          <eva-icon name="book-open-outline" fill="#bd27b9" width="120" height="120"></eva-icon>
        </b-col>
      </b-row>
    </b-card>

    <!-- Featured Documents Section -->
    <b-card class="mb-4" v-if="featuredDocs.length > 0">
      <h3 class="section-title">
        <eva-icon name="star-outline" fill="#bd27b9" class="mr-2"></eva-icon>
        Featured Documentation
      </h3>
      <b-row>
        <b-col md="4" v-for="doc in featuredDocs" :key="doc.id" class="mb-3">
          <b-card class="featured-doc-card h-100" @click="navigateTo(doc.urlPath)">
            <div class="featured-doc-content">
              <h5 class="featured-doc-title">{{ doc.title }}</h5>
              <p class="featured-doc-description">{{ doc.description || 'No description available' }}</p>
              <div class="featured-doc-meta">
                <b-badge variant="secondary" class="mr-2">{{ doc.category }}</b-badge>
                <template v-if="doc.tags">
                  <span v-for="tag in doc.tags.slice(0, 2)" :key="tag" class="tag-badge">
                    {{ tag }}
                  </span>
                </template>
              </div>
            </div>
          </b-card>
        </b-col>
      </b-row>
    </b-card>

    <!-- Recent Updates Section -->
    <b-card class="mb-4">
      <h3 class="section-title">
        <eva-icon name="clock-outline" fill="#bd27b9" class="mr-2"></eva-icon>
        Recent Updates
      </h3>
      <b-table
        :items="recentUpdates"
        :fields="tableFields"
        striped
        hover
        responsive
        @row-clicked="onRowClick"
        class="recent-updates-table"
      >
        <template #cell(title)="data">
          <strong>{{ data.value }}</strong>
          <br>
          <small class="text-muted">{{ data.item.description }}</small>
        </template>
        <template #cell(category)="data">
          <b-badge variant="info">{{ data.value }}</b-badge>
        </template>
        <template #cell(modifiedDate)="data">
          {{ formatDate(data.value) }}
        </template>
        <template #cell(modifiedBy)="data">
          <span class="text-muted">{{ data.value }}</span>
        </template>
      </b-table>
    </b-card>

    <!-- Browse by Category Section -->
    <b-card>
      <h3 class="section-title">
        <eva-icon name="grid-outline" fill="#bd27b9" class="mr-2"></eva-icon>
        Browse by Category
      </h3>
      <b-row>
        <b-col md="4" v-for="category in categories" :key="category.id" class="mb-3">
          <b-card class="category-card h-100" @click="navigateTo(category.slug)">
            <div class="d-flex align-items-start">
              <eva-icon name="folder-outline" fill="#bd27b9" class="mr-3 mt-1" width="32" height="32"></eva-icon>
              <div class="flex-grow-1">
                <h5 class="category-card-title">{{ category.name }}</h5>
                <p class="category-card-count">{{ category.documentCount }} document{{ category.documentCount !== 1 ? 's' : '' }}</p>
              </div>
            </div>
          </b-card>
        </b-col>
      </b-row>
    </b-card>
  </div>
</template>

<script>
export default {
  name: 'DocsIndex',

  async asyncData({ $axios, payload }) {
    if (payload && payload.docsData) {
      return {
        docsData: payload.docsData,
        loadingNav: false,
      };
    }

    try {
      const docsData = await $axios
        .get("/knowledge-base/docs.json")
        .catch(() =>
          $axios.get(
            "https://raw.githubusercontent.com/Public-Health-Scotland/technical-docs/main/dist/docs.json"
          )
        )
        .then((r) => r.data);

      return {
        docsData: docsData || null,
        loadingNav: false,
      };
    } catch (error) {
      return {
        docsData: null,
        loadingNav: true,
      };
    }
  },

  data() {
    return {
      docsData: null,
      loadingNav: true,
      tableFields: [
        { key: 'title', label: 'Document' },
        { key: 'category', label: 'Category' },
        { key: 'modifiedDate', label: 'Updated' },
        { key: 'modifiedBy', label: 'Author' },
      ],
    };
  },

  computed: {
    categories() {
      if (!this.docsData || !this.docsData.categories) return [];
      return this.docsData.categories.sort((a, b) => {
        if (a.name === "Glossary") return 1;
        if (b.name === "Glossary") return -1;
        return 0;
      });
    },

    totalDocuments() {
      return this.docsData?.metadata?.totalDocuments || 0;
    },

    recentUpdatesCount() {
      return Math.min(10, this.totalDocuments);
    },

    allDocuments() {
      if (!this.categories) return [];
      
      const docs = [];
      this.categories.forEach(category => {
        if (category.documents) {
          category.documents.forEach(doc => {
            docs.push({
              ...doc,
              category: category.name,
            });
          });
        }
      });
      return docs;
    },

    recentUpdates() {
      return this.allDocuments
        .sort((a, b) => new Date(b.modifiedDate) - new Date(a.modifiedDate))
        .slice(0, 10);
    },

    featuredDocs() {
      // Get documents tagged as 'featured' or with high importance
      const featured = this.allDocuments.filter(doc => 
        doc.tags && (doc.tags.includes('featured') || doc.tags.includes('getting-started'))
      );
      
      // If no featured docs, return most recently modified
      if (featured.length === 0) {
        return this.recentUpdates.slice(0, 3);
      }
      
      return featured.slice(0, 3);
    },
  },

  methods: {
    navigateTo(path) {
      this.$router.push(`/docs/${path}`);
    },

    onRowClick(item) {
      this.$router.push(`/docs/${item.urlPath}`);
    },

    formatDate(dateString) {
      if (!dateString) return 'Unknown';
      const date = new Date(dateString);
      return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    },
  },

  async mounted() {
    if (!this.docsData) {
      try {
        const docsData = await this.$axios
          .get("/knowledge-base/docs.json")
          .then((r) => r.data);

        if (docsData) {
          this.docsData = docsData;
          this.loadingNav = false;
        }
      } catch (error) {
        console.warn("Failed to load docs data:", error.message);
      }
    }
  },
};
</script>

<style scoped lang="scss">
.docs-home {
  max-width: 1200px;
  margin: 0 auto;
}

.hero-section {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #212529;
  margin-bottom: 1rem;
}

.hero-description {
  font-size: 1.125rem;
  color: #6c757d;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.hero-stats {
  display: flex;
  gap: 2rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  
  strong {
    font-size: 2rem;
    color: #bd27b9;
    font-weight: 700;
  }
  
  span {
    font-size: 0.875rem;
    color: #6c757d;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #212529;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
}

.featured-doc-card {
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #e9ecef;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(189, 39, 185, 0.15);
    border-color: #bd27b9;
  }
}

.featured-doc-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.featured-doc-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #212529;
  margin-bottom: 0.75rem;
}

.featured-doc-description {
  font-size: 0.875rem;
  color: #6c757d;
  flex-grow: 1;
  margin-bottom: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.featured-doc-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tag-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  color: #6c757d;
  background: #f8f9fa;
  border-radius: 4px;
}

.recent-updates-table {
  cursor: pointer;
  
  ::v-deep tbody tr:hover {
    background-color: rgba(189, 39, 185, 0.05);
  }
}

.category-card {
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #e9ecef;
  
  &:hover {
    border-color: #bd27b9;
    box-shadow: 0 2px 8px rgba(189, 39, 185, 0.1);
  }
}

.category-card-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #212529;
  margin-bottom: 0.25rem;
}

.category-card-count {
  font-size: 0.875rem;
  color: #6c757d;
  margin-bottom: 0;
}

@media (max-width: 767px) {
  .hero-title {
    font-size: 2rem;
  }
  
  .hero-description {
    font-size: 1rem;
  }
  
  .hero-stats {
    flex-direction: column;
    gap: 1rem;
  }
}
</style>
