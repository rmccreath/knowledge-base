export default {
  /*
   ** Nuxt rendering mode
   ** See https://nuxtjs.org/api/configuration-mode
   */
  ssr: true,  // Enable SSR for static generation
  /*
   ** Nuxt target
   ** See https://nuxtjs.org/api/configuration-target
   */
  target: 'static',
  router: {
    base: "/knowledge-base/",
    middleware: ['docs-redirect'], // Phase 1: Handle URL redirects
  },
  generate: {
    fallback: true,
    dir: "docs",
    routes: async () => {
      // Generate routes for all documentation pages from docs.json
      const fs = require('fs');
      const path = require('path');

      const docsJsonPath = path.join(__dirname, 'static', 'docs.json');

      if (!fs.existsSync(docsJsonPath)) {
        console.warn('⚠️  docs.json not found, skipping route generation');
        return [];
      }

      const docsData = JSON.parse(fs.readFileSync(docsJsonPath, 'utf8'));
      const routes = [];

      // Helper function to recursively extract routes with payloads
      function extractRoutes(categories) {
        for (const category of categories) {
          // Add category README route with payload
          if (category.readme) {
            routes.push({
              route: `/docs/${category.slug}`,
              payload: {
                document: category.readme,
                category: category,
                docsData: docsData  // Include full data for navigation
              }
            });
          }

          // Add document routes with payload
          for (const doc of category.documents || []) {
            routes.push({
              route: `/docs/${doc.urlPath}`,
              payload: {
                document: doc,
                category: category,
                docsData: docsData  // Include full data for navigation
              }
            });
          }

          // Recursively process subcategories
          if (category.subcategories && category.subcategories.length > 0) {
            extractRoutes(category.subcategories);
          }
        }
      }

      extractRoutes(docsData.categories);

      console.log(`📄 Generating ${routes.length} documentation routes with payloads`);
      return routes;
    }
  },
  /*
   ** Headers of the page
   ** See https://nuxtjs.org/api/configuration-head
   */
  head: {
    title: "PHS Data Science - Knowledge Base",
    meta: [
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        hid: "description",
        name: "description",
        content: process.env.npm_package_description || "",
      },
    ],
    link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
    script: [
      {
        src: "https://cdn.lordicon.com/libs/frhvbuzj/lord-icon-2.0.2.js",
      },
    ],
  },
  /*
   ** Global CSS
   */
  css: [
    '@/assets/scss/main.scss',
    '@/assets/css/code-blocks.css'
  ],
  /*
   ** Plugins to load before mounting the App
   ** https://nuxtjs.org/guide/plugins
   */
  plugins: [
    { src: "@/plugins/eva-icons", mode: "client" },  // Client-side only to avoid SSR window errors
    { src: "@/plugins/prism.client.js", mode: "client" },  // Prism syntax highlighting (client-side only)
    "@/plugins/google-analytics",
    "@/plugins/theme.js"  // Theme management plugin
  ],
  /*
   ** Auto import components
   ** See https://nuxtjs.org/api/configuration-components
   */
  components: true,
  /*
   ** Nuxt.js dev-modules
   */
  buildModules: [
    '@nuxtjs/style-resources'
  ],
  /*
   ** Nuxt.js modules
   */
  modules: [
    // Doc: https://bootstrap-vue.js.org
    "bootstrap-vue/nuxt",
    "@nuxtjs/axios",
  ],
  /*
   ** Style Resources Configuration
   ** Globally inject SCSS tokens and mixins
   */
  styleResources: {
    scss: [
      '@/assets/scss/tokens/_index.scss',
      '@/assets/scss/mixins/_index.scss'
    ]
  },
  /*
   ** Build configuration
   ** See https://nuxtjs.org/api/configuration-build/
   */
  build: {
    loaders: {
      sass: {
        implementation: require("sass"),
        sassOptions: {
          api: 'modern-compiler',
          silenceDeprecations: ['legacy-js-api', 'import']
        }
      },
      scss: {
        implementation: require("sass"),
        sassOptions: {
          api: 'modern-compiler',
          silenceDeprecations: ['legacy-js-api', 'import']
        }
      },
    },
  },
  // build: {
  //   extend(config) {
  //     const vueLoader = config.module.rules.find(rule => rule.loader === 'vue-loader')
  //     vueLoader.options.transformAssetUrls = {
  //       video: ['src', 'poster'],
  //       source: 'src',
  //       img: 'src',
  //       image: 'xlink:href',
  //       'b-avatar': 'src',
  //       'b-img': 'src',
  //       'b-img-lazy': ['src', 'blank-src'],
  //       'b-card': 'img-src',
  //       'b-card-img': 'src',
  //       'b-card-img-lazy': ['src', 'blank-src'],
  //       'b-carousel-slide': 'img-src',
  //       'b-embed': 'src'
  //     }
  //   }
  // }
};
