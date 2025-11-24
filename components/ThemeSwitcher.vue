<template>
  <div class="theme-switcher">
    <b-dropdown
      :text="currentThemeLabel"
      variant="outline-secondary"
      size="sm"
      right
      class="theme-dropdown"
      aria-label="Theme Switcher"
    >
      <template #button-content>
        <eva-icon
          :name="currentThemeIcon"
          fill="currentColor"
          width="18"
          height="18"
          class="theme-icon"
        ></eva-icon>
        <span class="theme-label">{{ currentThemeLabel }}</span>
      </template>

      <b-dropdown-item
        v-for="theme in themes"
        :key="theme.value"
        :active="currentTheme === theme.value"
        @click="setTheme(theme.value)"
      >
        <eva-icon
          :name="theme.icon"
          fill="currentColor"
          width="18"
          height="18"
          class="theme-icon"
        ></eva-icon>
        {{ theme.label }}
        <eva-icon
          v-if="currentTheme === theme.value"
          name="checkmark-outline"
          fill="currentColor"
          width="16"
          height="16"
          class="check-icon"
        ></eva-icon>
      </b-dropdown-item>
    </b-dropdown>
  </div>
</template>

<script>
export default {
  name: 'ThemeSwitcher',
  data() {
    return {
      currentTheme: 'light',
      themes: [
        {
          value: 'light',
          label: 'Light',
          icon: 'sun-outline'
        },
        {
          value: 'dark',
          label: 'Dark',
          icon: 'moon-outline'
        },
        {
          value: 'high-contrast',
          label: 'High Contrast',
          icon: 'contrast-outline'
        }
      ]
    };
  },
  computed: {
    currentThemeLabel() {
      const theme = this.themes.find(t => t.value === this.currentTheme);
      return theme ? theme.label : 'Theme';
    },
    currentThemeIcon() {
      const theme = this.themes.find(t => t.value === this.currentTheme);
      return theme ? theme.icon : 'sun-outline';
    }
  },
  mounted() {
    // Get initial theme from plugin
    if (this.$theme) {
      this.currentTheme = this.$theme.get();
    }

    // Listen for theme changes
    if (process.client) {
      window.addEventListener('themechange', this.onThemeChange);
    }
  },
  beforeDestroy() {
    // Clean up event listener
    if (process.client) {
      window.removeEventListener('themechange', this.onThemeChange);
    }
  },
  methods: {
    setTheme(themeName) {
      if (this.$theme) {
        this.$theme.set(themeName);
        this.currentTheme = themeName;
      }
    },
    onThemeChange(event) {
      this.currentTheme = event.detail.theme;
    }
  }
};
</script>

<style scoped>
.theme-switcher {
  display: inline-block;
}

.theme-dropdown {
  /* Ensure dropdown button uses theme colors */
  button {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    border-color: var(--color-border-medium);
    color: var(--color-text-primary);
    background-color: var(--color-surface);
    transition: all 0.2s ease;

    &:hover {
      border-color: var(--color-primary);
      background-color: var(--color-surface-elevated);
    }

    &:focus-visible {
      outline: 2px solid var(--color-focus);
      outline-offset: 2px;
    }

    &:focus:not(:focus-visible) {
      outline: none;
    }
  }
}

.theme-icon {
  flex-shrink: 0;
}

.theme-label {
  @media (max-width: 767px) {
    display: none;
  }
}

::v-deep .dropdown-menu {
  background-color: var(--color-card-bg);
  border-color: var(--color-border-medium);
  box-shadow: var(--shadow-lg);
  min-width: 180px;
}

::v-deep .dropdown-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-text-primary);
  padding: 0.5rem 1rem;
  transition: background-color 0.2s ease, color 0.2s ease;

  &:hover {
    background-color: var(--color-surface);
    color: var(--color-text-primary);
  }

  &.active {
    background-color: var(--color-primary);
    color: var(--color-text-inverse);
    font-weight: 600;
  }

  &:focus-visible {
    outline: 2px solid var(--color-focus);
    outline-offset: -2px;
  }

  &:focus:not(:focus-visible) {
    outline: none;
  }

  .check-icon {
    margin-left: auto;
  }
}
</style>
