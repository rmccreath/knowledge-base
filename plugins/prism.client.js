import Prism from 'prismjs';

// Import Prism languages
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
import 'prismjs/components/prism-markup';

// Import GitHub theme
import 'prismjs/themes/prism.css';

export default ({ app }, inject) => {
  // Make Prism available globally
  inject('prism', Prism);

  // Helper function to enhance code blocks
  const enhanceCodeBlocks = (container) => {
    if (!container) return;

    const codeBlocks = container.querySelectorAll('pre code');

    codeBlocks.forEach((codeElement) => {
      const preElement = codeElement.parentElement;

      // Skip if already enhanced
      if (preElement.classList.contains('enhanced-code-block')) {
        return;
      }

      // Detect language from class name
      let language = 'text';
      const classList = Array.from(codeElement.classList);
      const langClass = classList.find(cls => cls.startsWith('language-'));
      if (langClass) {
        language = langClass.replace('language-', '');
      }

      // Normalize language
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
      language = languageMap[language] || language;

      // Get code content
      const code = codeElement.textContent;

      // Apply syntax highlighting if language is supported
      if (Prism.languages[language]) {
        try {
          codeElement.innerHTML = Prism.highlight(code, Prism.languages[language], language);
          codeElement.classList.add(`language-${language}`);
          preElement.classList.add(`language-${language}`);
        } catch (e) {
          console.warn('Prism highlighting failed:', e);
        }
      }

      // Create wrapper
      const wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper enhanced-code-block';

      // Create header
      const header = document.createElement('div');
      header.className = 'code-block-header';

      // Language badge
      if (language && language !== 'text') {
        const languageBadge = document.createElement('span');
        languageBadge.className = 'language-badge';
        languageBadge.textContent = language;
        header.appendChild(languageBadge);
      }

      // Copy button
      const copyButton = document.createElement('button');
      copyButton.className = 'copy-button';
      copyButton.type = 'button';
      copyButton.innerHTML = '<span class="copy-text">Copy</span>';

      copyButton.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(code);
          } else {
            // Fallback
            const textArea = document.createElement('textarea');
            textArea.value = code;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
          }

          copyButton.classList.add('copied');
          copyButton.innerHTML = '<span class="copy-text">Copied!</span>';
          setTimeout(() => {
            copyButton.classList.remove('copied');
            copyButton.innerHTML = '<span class="copy-text">Copy</span>';
          }, 2000);
        } catch (error) {
          console.error('Failed to copy code:', error);
        }
      });

      header.appendChild(copyButton);

      // Wrap the elements
      preElement.parentElement.insertBefore(wrapper, preElement);
      wrapper.appendChild(header);
      wrapper.appendChild(preElement);

      // Add styling classes
      preElement.classList.add('enhanced-pre');
      codeElement.classList.add('enhanced-code');
    });
  };

  // Inject the helper function
  inject('enhanceCodeBlocks', enhanceCodeBlocks);
};
