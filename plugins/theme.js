// =============================================================================
// THEME PLUGIN
// =============================================================================
// Vue plugin for managing theme switching across light, dark, and high-contrast modes
// Persists theme preference to localStorage and applies on mount

export default ({ app }, inject) => {
  // Theme manager object
  const theme = {
    // Available themes
    themes: ['light', 'dark', 'high-contrast'],

    // Current theme
    current: 'light',

    // Set theme
    set(themeName) {
      // Validate theme name
      if (!this.themes.includes(themeName)) {
        console.warn(`Invalid theme "${themeName}". Falling back to "light".`);
        themeName = 'light';
      }

      // Update current theme
      this.current = themeName;

      // Apply theme to document
      if (process.client) {
        document.documentElement.setAttribute('data-theme', themeName);

        // Save to localStorage
        try {
          localStorage.setItem('theme', themeName);
        } catch (e) {
          console.warn('Unable to save theme preference to localStorage:', e);
        }

        // Dispatch custom event for theme change
        window.dispatchEvent(new CustomEvent('themechange', {
          detail: { theme: themeName }
        }));
      }
    },

    // Get current theme
    get() {
      return this.current;
    },

    // Toggle between themes
    toggle() {
      const currentIndex = this.themes.indexOf(this.current);
      const nextIndex = (currentIndex + 1) % this.themes.length;
      const nextTheme = this.themes[nextIndex];
      this.set(nextTheme);
    },

    // Cycle to next theme
    next() {
      this.toggle();
    },

    // Cycle to previous theme
    previous() {
      const currentIndex = this.themes.indexOf(this.current);
      const prevIndex = currentIndex === 0 ? this.themes.length - 1 : currentIndex - 1;
      const prevTheme = this.themes[prevIndex];
      this.set(prevTheme);
    },

    // Check if a specific theme is active
    is(themeName) {
      return this.current === themeName;
    },

    // Initialize theme from localStorage or system preference
    init() {
      if (!process.client) return;

      let savedTheme = null;

      // Try to get saved theme from localStorage
      try {
        savedTheme = localStorage.getItem('theme');
      } catch (e) {
        console.warn('Unable to access localStorage:', e);
      }

      // If no saved theme, check system preference
      if (!savedTheme) {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
          savedTheme = 'dark';
        } else if (window.matchMedia && window.matchMedia('(prefers-contrast: more)').matches) {
          savedTheme = 'high-contrast';
        } else {
          savedTheme = 'light';
        }
      }

      // Apply the theme
      this.set(savedTheme);

      // Listen for system theme changes
      if (window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
          // Only auto-switch if user hasn't manually set a theme
          const userSetTheme = localStorage.getItem('theme');
          if (!userSetTheme) {
            this.set(e.matches ? 'dark' : 'light');
          }
        });

        window.matchMedia('(prefers-contrast: more)').addEventListener('change', (e) => {
          const userSetTheme = localStorage.getItem('theme');
          if (!userSetTheme && e.matches) {
            this.set('high-contrast');
          }
        });
      }
    },

    // Reset to system default
    reset() {
      if (!process.client) return;

      try {
        localStorage.removeItem('theme');
      } catch (e) {
        console.warn('Unable to remove theme from localStorage:', e);
      }

      this.init();
    }
  };

  // Inject theme manager into Vue context
  inject('theme', theme);

  // Initialize theme on client side
  if (process.client) {
    theme.init();
  }
};
