<template>
  <div class="code-block-wrapper">
    <div class="code-block-header">
      <span v-if="language" class="language-badge">{{ language }}</span>
      <button
        class="copy-button"
        @click="copyCode"
        :class="{ 'copied': copied }"
        type="button"
      >
        <span v-if="!copied">
          <eva-icon name="copy-outline" width="16" height="16" fill="currentColor"></eva-icon>
          Copy
        </span>
        <span v-else>
          <eva-icon name="checkmark-outline" width="16" height="16" fill="currentColor"></eva-icon>
          Copied!
        </span>
      </button>
    </div>
    <pre :class="['language-' + language]"><code :class="['language-' + language]" ref="codeElement" v-html="highlightedCode"></code></pre>
  </div>
</template>

<script>
import Prism from 'prismjs';
// Import languages
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-r';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-scss';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-markup'; // HTML

export default {
  name: 'CodeBlock',
  props: {
    code: {
      type: String,
      required: true
    },
    language: {
      type: String,
      default: 'text'
    }
  },
  data() {
    return {
      copied: false
    };
  },
  computed: {
    highlightedCode() {
      if (!this.code) return '';

      // Normalize language name
      let lang = this.language.toLowerCase();

      // Map common aliases
      const languageMap = {
        'js': 'javascript',
        'ts': 'typescript',
        'py': 'python',
        'sh': 'bash',
        'shell': 'bash',
        'yml': 'yaml',
        'html': 'markup',
        'xml': 'markup',
        'svg': 'markup'
      };

      lang = languageMap[lang] || lang;

      // Check if language is supported
      if (Prism.languages[lang]) {
        try {
          return Prism.highlight(this.code, Prism.languages[lang], lang);
        } catch (e) {
          console.warn('Prism highlighting failed:', e);
          return this.escapeHtml(this.code);
        }
      }

      // Fallback to plain text
      return this.escapeHtml(this.code);
    }
  },
  methods: {
    async copyCode() {
      try {
        // Use modern clipboard API
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(this.code);
        } else {
          // Fallback for older browsers or non-HTTPS
          const textArea = document.createElement('textarea');
          textArea.value = this.code;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          document.body.appendChild(textArea);
          textArea.select();
          try {
            document.execCommand('copy');
          } catch (e) {
            console.error('Copy failed:', e);
          }
          document.body.removeChild(textArea);
        }

        this.copied = true;
        setTimeout(() => {
          this.copied = false;
        }, 2000);
      } catch (error) {
        console.error('Failed to copy code:', error);
      }
    },
    escapeHtml(text) {
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }
  }
};
</script>

<style scoped>
.code-block-wrapper {
  position: relative;
  margin: 1.5rem 0;
  border-radius: 6px;
  border: 1px solid #e1e4e8;
  background: #f6f8fa;
  overflow: hidden;
}

.code-block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 1rem;
  background: #ffffff;
  border-bottom: 1px solid #e1e4e8;
}

.language-badge {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  color: #586069;
  letter-spacing: 0.5px;
}

.copy-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  background: transparent;
  border: 1px solid #e1e4e8;
  border-radius: 4px;
  color: #586069;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.copy-button:hover {
  background: #f6f8fa;
  border-color: #cbd2d9;
}

.copy-button.copied {
  background: #d4edda;
  border-color: #c3e6cb;
  color: #155724;
}

pre {
  margin: 0;
  padding: 1rem;
  overflow-x: auto;
  background: #f6f8fa;
  font-family: 'SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo', monospace;
  font-size: 0.875rem;
  line-height: 1.6;
}

code {
  font-family: inherit;
  background: transparent;
}

/* Prism GitHub Theme Overrides */
::v-deep .token.comment,
::v-deep .token.prolog,
::v-deep .token.doctype,
::v-deep .token.cdata {
  color: #6a737d;
}

::v-deep .token.punctuation {
  color: #24292e;
}

::v-deep .token.property,
::v-deep .token.tag,
::v-deep .token.boolean,
::v-deep .token.number,
::v-deep .token.constant,
::v-deep .token.symbol,
::v-deep .token.deleted {
  color: #005cc5;
}

::v-deep .token.selector,
::v-deep .token.attr-name,
::v-deep .token.string,
::v-deep .token.char,
::v-deep .token.builtin,
::v-deep .token.inserted {
  color: #032f62;
}

::v-deep .token.operator,
::v-deep .token.entity,
::v-deep .token.url,
::v-deep .language-css .token.string,
::v-deep .style .token.string {
  color: #d73a49;
}

::v-deep .token.atrule,
::v-deep .token.attr-value,
::v-deep .token.keyword {
  color: #d73a49;
}

::v-deep .token.function,
::v-deep .token.class-name {
  color: #6f42c1;
}

::v-deep .token.regex,
::v-deep .token.important,
::v-deep .token.variable {
  color: #e36209;
}

/* Responsive */
@media (max-width: 767px) {
  .code-block-header {
    padding: 0.375rem 0.75rem;
  }

  .language-badge {
    font-size: 0.625rem;
  }

  .copy-button {
    font-size: 0.75rem;
    padding: 0.25rem 0.5rem;
  }

  pre {
    padding: 0.75rem;
    font-size: 0.8125rem;
  }
}
</style>
