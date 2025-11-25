<template>
  <b-modal
    id="search-modal"
    v-model="showModal"
    size="lg"
    hide-header
    hide-footer
    body-class="search-modal-body"
    @shown="onModalShown"
    @hidden="onModalHidden"
    aria-labelledby="search-modal-title"
    aria-describedby="search-modal-description"
  >
    <div class="search-modal-container">
      <!-- Visually hidden title and description for ARIA -->
      <h2 id="search-modal-title" class="sr-only">Search Documentation</h2>
      <p id="search-modal-description" class="sr-only">Search across all documentation pages. Use arrow keys to navigate results and Enter to select.</p>

      <!-- Search Input -->
      <div class="search-input-wrapper">
        <eva-icon name="search-outline" fill="#6c757d" class="search-icon" aria-hidden="true"></eva-icon>
        <input
          ref="searchInput"
          v-model="searchQuery"
          type="text"
          class="search-input"
          placeholder="Search documentation..."
          aria-label="Search documentation"
          aria-autocomplete="list"
          aria-controls="search-results"
          :aria-activedescendant="searchResults.length > 0 ? `result-${selectedIndex}` : null"
          @input="onSearchInput"
          @keydown.down.prevent="navigateResults(1)"
          @keydown.up.prevent="navigateResults(-1)"
          @keydown.enter="selectResult"
          @keydown.esc="closeModal"
        />
        <button class="close-button" @click="closeModal" aria-label="Close search modal">
          <eva-icon name="close-outline" fill="#6c757d" aria-hidden="true"></eva-icon>
        </button>
      </div>

      <!-- Search Results -->
      <div v-if="searchQuery.length > 0" class="search-results">
        <div v-if="searchResults.length === 0" class="no-results" role="status" aria-live="polite">
          <eva-icon name="alert-circle-outline" fill="#adb5bd" width="48" height="48" aria-hidden="true"></eva-icon>
          <p>No results found for "{{ searchQuery }}"</p>
          <p class="no-results-hint">Try different keywords or check spelling</p>
        </div>

        <div v-else class="results-list">
          <div class="results-header" role="status" aria-live="polite">
            <span class="results-count">{{ searchResults.length }} result{{ searchResults.length !== 1 ? 's' : '' }}</span>
          </div>

          <div
            id="search-results"
            role="listbox"
            aria-label="Search results"
          >
            <div
              v-for="(result, index) in searchResults"
              :key="result.item.id"
              :id="`result-${index}`"
              :class="['result-item', { 'result-item-active': index === selectedIndex }]"
              role="option"
              :aria-selected="index === selectedIndex"
              @click="navigateToResult(result.item)"
              @mouseenter="selectedIndex = index"
            >
            <div class="result-content">
              <div class="result-header">
                <h5 class="result-title">
                  <eva-icon
                    :name="result.item.type === 'category' ? 'folder-outline' : 'file-text-outline'"
                    fill="#bd27b9"
                    width="16"
                    height="16"
                    class="result-icon"
                  ></eva-icon>
                  <span v-html="highlightMatch(result.item.title, searchQuery)"></span>
                </h5>
                <div class="result-meta">
                  <div class="match-quality">
                    <div class="signal-bars">
                      <div
                        v-for="bar in 3"
                        :key="bar"
                        :class="['signal-bar', { 'active': bar <= getMatchQuality(result.score).bars }]"
                      ></div>
                    </div>
                    <span class="match-label">{{ getMatchQuality(result.score).label }}</span>
                  </div>
                </div>
              </div>

              <p v-if="result.item.description" class="result-description">
                <span v-html="highlightMatch(result.item.description, searchQuery)"></span>
              </p>

              <div class="result-footer">
                <b-badge variant="secondary" pill>{{ result.item.category }}</b-badge>
                <span class="result-path">{{ result.item.urlPath }}</span>
              </div>
            </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State / Help -->
      <div v-else class="search-help">
        <eva-icon name="bulb-outline" fill="#adb5bd" width="48" height="48" aria-hidden="true"></eva-icon>
        <h5>Quick Search</h5>
        <p>Start typing to search across all documentation</p>
        <div class="search-tips">
          <div class="tip-item">
            <kbd>↑</kbd><kbd>↓</kbd> Navigate
          </div>
          <div class="tip-item">
            <kbd>Enter</kbd> Select
          </div>
          <div class="tip-item">
            <kbd>Esc</kbd> Close
          </div>
        </div>
      </div>

      <!-- Keyboard Hint -->
      <div class="modal-footer-hint">
        <kbd>⌘</kbd><kbd>K</kbd> or <kbd>Ctrl</kbd><kbd>K</kbd> to toggle search
      </div>
    </div>
  </b-modal>
</template>

<script>
import Fuse from 'fuse.js';

export default {
  name: 'SearchModal',
  props: {
    docsData: {
      type: Object,
      default: null
    },
    show: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      showModal: false,
      searchQuery: '',
      searchResults: [],
      selectedIndex: 0,
      fuse: null
    };
  },
  watch: {
    show(newVal) {
      this.showModal = newVal;
    },
    showModal(newVal) {
      this.$emit('update:show', newVal);
    },
    docsData: {
      handler(newVal) {
        if (newVal) {
          this.initializeFuse();
        }
      },
      immediate: true
    }
  },
  methods: {
    initializeFuse() {
      if (!this.docsData || !this.docsData.categories) return;

      // Build searchable document list
      const searchableItems = [];

      const processCategories = (categories) => {
        categories.forEach(category => {
          // Add category
          if (category.readme) {
            searchableItems.push({
              id: category.id,
              title: category.name,
              description: category.description || '',
              urlPath: category.slug,
              category: category.name,
              tags: category.tags || [],
              type: 'category',
              snippet: category.readme.content ? category.readme.content.substring(0, 300) : ''
            });
          }

          // Add documents
          if (category.documents) {
            category.documents.forEach(doc => {
              searchableItems.push({
                id: doc.id,
                title: doc.title,
                description: doc.description || '',
                urlPath: doc.urlPath,
                category: category.name,
                tags: doc.tags || [],
                type: 'document',
                snippet: doc.content ? doc.content.substring(0, 300) : ''
              });
            });
          }

          // Process subcategories
          if (category.subcategories) {
            processCategories(category.subcategories);
          }
        });
      };

      processCategories(this.docsData.categories);

      // Initialize Fuse with the searchable items
      this.fuse = new Fuse(searchableItems, {
        keys: [
          { name: 'title', weight: 0.3 },
          { name: 'snippet', weight: 0.25 },  // Increased weight for content
          { name: 'description', weight: 0.2 },
          { name: 'tags', weight: 0.15 },
          { name: 'category', weight: 0.1 }
        ],
        threshold: 0.4,
        includeScore: true,
        minMatchCharLength: 2,
        shouldSort: true,
        ignoreLocation: true,  // Search entire text, not just beginning
        findAllMatches: true   // Find all matching patterns
      });
    },

    onSearchInput() {
      if (!this.searchQuery || this.searchQuery.length < 2) {
        this.searchResults = [];
        this.selectedIndex = 0;
        return;
      }

      if (!this.fuse) {
        this.initializeFuse();
      }

      const results = this.fuse.search(this.searchQuery);
      this.searchResults = results.map(result => ({
        ...result,
        score: Math.round((1 - result.score) * 100)
      }));

      this.selectedIndex = 0;
    },

    navigateResults(direction) {
      if (this.searchResults.length === 0) return;

      this.selectedIndex += direction;

      if (this.selectedIndex < 0) {
        this.selectedIndex = this.searchResults.length - 1;
      } else if (this.selectedIndex >= this.searchResults.length) {
        this.selectedIndex = 0;
      }

      // Scroll selected item into view
      this.$nextTick(() => {
        const activeItem = document.querySelector('.result-item-active');
        if (activeItem) {
          activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    },

    selectResult() {
      if (this.searchResults.length > 0 && this.selectedIndex >= 0) {
        this.navigateToResult(this.searchResults[this.selectedIndex].item);
      }
    },

    navigateToResult(item) {
      this.$router.push(`/docs/${item.urlPath}`);
      this.closeModal();
    },

    closeModal() {
      this.showModal = false;
      this.$emit('update:show', false);
    },

    onModalShown() {
      // Focus input when modal is fully shown
      this.$nextTick(() => {
        if (this.$refs.searchInput) {
          this.$refs.searchInput.focus();
        }
      });
    },

    onModalHidden() {
      // Clean up after modal is fully hidden
      this.searchQuery = '';
      this.searchResults = [];
      this.selectedIndex = 0;
    },

    getMatchQuality(score) {
      if (score >= 70) {
        return { label: 'Strong match', bars: 3 };
      } else if (score >= 40) {
        return { label: 'Moderate match', bars: 2 };
      } else {
        return { label: 'Weak match', bars: 1 };
      }
    },

    highlightMatch(text, query) {
      if (!query || !text) return text;

      const regex = new RegExp(`(${query})`, 'gi');
      return text.replace(regex, '<mark>$1</mark>');
    }
  }
};
</script>

<style scoped>
/* Screen reader only content */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.search-modal-body {
  padding: 0;
}

.search-modal-container {
  display: flex;
  flex-direction: column;
  max-height: 70vh;
}

.search-input-wrapper {
  display: flex;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
  background: #ffffff;
}

.search-icon {
  margin-right: 0.75rem;
}

.search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 1.125rem;
  color: #212529;
  background: transparent;
}

.search-input::placeholder {
  color: #adb5bd;
}

.close-button {
  padding: 0.25rem;
  background: transparent;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s ease;
}

.close-button:hover {
  background: #f8f9fa;
}

.search-results {
  flex: 1;
  overflow-y: auto;
  min-height: 200px;
  max-height: calc(70vh - 150px);
}

.no-results {
  text-align: center;
  padding: 3rem 1.5rem;
  color: #6c757d;
}

.no-results p {
  margin-top: 1rem;
  margin-bottom: 0.5rem;
}

.no-results-hint {
  font-size: 0.875rem;
  color: #adb5bd;
}

.results-list {
  padding: 0.5rem 0;
}

.results-header {
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  color: #6c757d;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

.result-item {
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: background 0.2s ease;
  border-left: 3px solid transparent;
}

.result-item:hover,
.result-item-active {
  background: #f8f9fa;
  border-left-color: #bd27b9;
}

.result-content {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.result-title {
  font-size: 1rem;
  font-weight: 600;
  color: #212529;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
}

.result-icon {
  flex-shrink: 0;
}

.result-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.match-quality {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.signal-bars {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 16px;
}

.signal-bar {
  width: 4px;
  background: #cbd2d9;
  border-radius: 1px;
  transition: background 0.2s ease;
}

.signal-bar:nth-child(1) {
  height: 6px;
}

.signal-bar:nth-child(2) {
  height: 10px;
}

.signal-bar:nth-child(3) {
  height: 14px;
}

.signal-bar.active {
  background: #28a745;
}

.match-label {
  font-size: 0.75rem;
  color: #6c757d;
  font-weight: 500;
  white-space: nowrap;
}

.result-description {
  font-size: 0.875rem;
  color: #6c757d;
  margin: 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.result-footer {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
}

.result-path {
  color: #adb5bd;
  font-family: 'SFMono-Regular', 'Consolas', monospace;
}

.search-help {
  text-align: center;
  padding: 3rem 1.5rem;
  color: #6c757d;
}

.search-help h5 {
  margin-top: 1rem;
  color: #495057;
}

.search-help p {
  margin-bottom: 1.5rem;
}

.search-tips {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-top: 2rem;
}

.tip-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6c757d;
}

kbd {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  font-family: 'SFMono-Regular', 'Consolas', monospace;
  color: #495057;
  background: #f8f9fa;
  border: 1px solid #cbd2d9;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.modal-footer-hint {
  padding: 0.75rem 1rem;
  background: #f8f9fa;
  border-top: 1px solid #e9ecef;
  text-align: center;
  font-size: 0.75rem;
  color: #6c757d;
}

/* Highlight matches */
::v-deep mark {
  background: #fff3cd;
  color: #856404;
  padding: 0.125rem 0.25rem;
  border-radius: 3px;
  font-weight: 600;
}

/* Custom scrollbar */
.search-results::-webkit-scrollbar {
  width: 8px;
}

.search-results::-webkit-scrollbar-track {
  background: #f1f3f4;
}

.search-results::-webkit-scrollbar-thumb {
  background: #cbd2d9;
  border-radius: 4px;
}

.search-results::-webkit-scrollbar-thumb:hover {
  background: #a0a8b0;
}

/* Responsive */
@media (max-width: 767px) {
  .search-tips {
    flex-direction: column;
    gap: 1rem;
  }

  .result-title {
    font-size: 0.9375rem;
  }

  .result-description {
    font-size: 0.8125rem;
  }
}
</style>
