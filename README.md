# PHS Data Science Knowledge Base - Frontend

A Nuxt.js static site frontend for the Public Health Scotland (PHS) Data Science Knowledge Base. This application consumes pre-compiled documentation from the [technical-docs](https://github.com/Public-Health-Scotland/technical-docs) repository and provides an intuitive, searchable interface for PHS staff.

## Phase 1 Implementation (v3 Roadmap)

This repository implements Phase 1 of the Knowledge Base v3 Roadmap, featuring:

- Static site generation (SSG) for fast, reliable documentation delivery
- Pre-compiled JSON data source (no GitHub API rate limiting)
- Slug-based URL routing for clean, bookmarkable URLs
- Floating table of contents for easy page navigation
- Author attribution and version tracking
- Related documents discovery
- GitHub issue integration for feedback

## Architecture

### Technology Stack

- **Framework**: Nuxt.js 2.x (Vue.js static site generator)
- **UI Components**: Bootstrap Vue
- **Markdown Rendering**: vue-markdown
- **Icons**: Eva Icons
- **Hosting**: GitHub Pages

### Data Flow

```
technical-docs repo
  └── docs.json (pre-compiled)
        ↓
  GitHub raw content URL
        ↓
  knowledge-base (this repo)
        ├── Static generation (nuxt generate)
        ├── Dynamic fetching (dev mode)
        └── Cached in Vuex store
        ↓
  Vue components render documentation
```

### Project Structure

```
knowledge-base/
├── pages/
│   ├── docs.vue              # Documentation layout with navigation
│   └── docs/
│       └── _.vue             # Dynamic document renderer (catchall route)
├── middleware/
│   └── docs-redirect.js      # URL redirect for backward compatibility
├── static/
│   └── docs.json             # Local copy of documentation (fallback)
├── store/
│   └── index.js              # Vuex store for docs data
├── nuxt.config.js            # Nuxt configuration
└── README.md                 # This file
```

## Features

### Document Viewing

- **Markdown Rendering**: Full GitHub-flavored markdown support
- **Code Highlighting**: Syntax highlighting for code blocks
- **Image Support**: Automatic image path resolution to GitHub raw content
- **Internal Links**: Seamless navigation between documents
- **External Links**: Open in new tab with proper security attributes

### Navigation

- **Category-based**: Documents organized by top-level categories
- **Expandable Sections**: Category documents hidden/shown with arrow icons
- **Active Highlighting**: Current document highlighted in navigation
- **Breadcrumbs**: Clear location indication

### Table of Contents

- **Floating Sidebar**: Sticky TOC on the right side (XL+ screens)
- **Heading Links**: H2 and H3 headings extracted automatically
- **Smooth Scrolling**: Click to jump to section
- **Visual Hierarchy**: Indented levels for clarity

### Document Metadata

- **Author Attribution**: Created by and modified by information
- **Dates**: Creation and last modification timestamps
- **Git Integration**: Automatically extracted from commit history
- **Display**: Shown below TOC in metadata card

### Issue Reporting

- **One-Click Feedback**: "Raise an issue" link on each document
- **Pre-filled Information**: Issue template includes document title, path, and URL
- **GitHub Integration**: Opens new issue in technical-docs repository

### Related Documents

- **Automatic Detection**: Internal links extracted from document
- **Visual Display**: Related docs shown in sidebar
- **Easy Navigation**: Click to jump to related content

### Search

- **Full-text Search**: Search across all documents
- **Category Filtering**: Results show source category
- **Tag Support**: Search by document tags
- **Real-time Results**: Dropdown results as you type

## Development

### Prerequisites

- Node.js >= 16.0.0
- npm >= 7.0.0

### Installation

```bash
# Clone the repository
git clone https://github.com/Public-Health-Scotland/knowledge-base.git
cd knowledge-base

# Install dependencies
npm install
```

### Development Server

```bash
# Start dev server at http://localhost:3000
npm run dev
```

The dev server will:

- Hot reload on file changes
- Fetch docs.json from technical-docs repository
- Use local static/docs.json as fallback
- Enable Vue DevTools

### Building for Production

```bash
# Generate static site
npm run generate

# Output will be in dist/ directory
```

### Preview Production Build

```bash
# Build and serve
npm run build
npm run start
```

## Updating Documentation

### Option 1: Automatic Update (GitHub Actions)

The docs.json file is automatically updated when changes are pushed to the technical-docs repository. No manual intervention required.

### Option 2: Manual Update

If you need to manually update the documentation:

```bash
# 1. Navigate to technical-docs repository
cd /path/to/technical-docs

# 2. Build the docs.json
npm run build:docs

# 3. Copy to knowledge-base static folder
cp dist/docs.json /path/to/knowledge-base/static/docs.json

# 4. Commit the update
cd /path/to/knowledge-base
git add static/docs.json
git commit -m "Update documentation"
git push
```

## URL Structure

### Clean URLs (Current)

- `/docs/category` - Category README
- `/docs/category/document` - Specific document
- `/docs/category/subcategory/document` - Nested documents

### Legacy URLs (Redirected)

- `/docs/Category%20Name` → `/docs/category-name`
- `/docs/category?doc=File.md` → `/docs/category/file`

Redirects are handled by `middleware/docs-redirect.js`.

## Configuration

### Nuxt Configuration

Key settings in nuxt.config.js:

- **Router Base**: `/knowledge-base/` for GitHub Pages
- **Target**: `static` for static site generation
- **SSR**: `true` for pre-rendering
- **Generate**: Routes dynamically generated from docs.json

### Environment Variables

No environment variables required. All configuration is in nuxt.config.js.

## Deployment

### GitHub Pages (Automatic)

Deployment is handled by GitHub Actions:

1. Push to main branch
2. GitHub Actions runs `npm run generate`
3. Static files deployed to gh-pages branch
4. Site available at https://public-health-scotland.github.io/knowledge-base/

### Manual Deployment

```bash
# Generate static site
npm run generate

# Deploy dist/ directory to your hosting provider
```

## Maintenance

### Common Tasks

#### Update Docs Content

Documentation content is managed in the technical-docs repository. Changes there will automatically propagate here.

#### Update Styling

Styles are in component `<style>` blocks and global CSS in `nuxt.config.js`.

#### Add New Features

1. Create/modify components in `pages/` or `components/`
2. Test in development mode
3. Generate static site and verify
4. Deploy

### Troubleshooting

#### docs.json Not Loading

**Symptoms**: Navigation shows loading skeleton indefinitely

**Solutions**:

1. Check static/docs.json exists
2. Verify file is valid JSON
3. Check browser console for errors
4. Clear browser cache

#### Routing Issues

**Symptoms**: 404 errors or incorrect redirects

**Solutions**:

1. Check middleware/docs-redirect.js for redirect logic
2. Verify slug generation matches docs.json
3. Check Nuxt generate configuration
4. Rebuild static site

#### Build Fails

**Symptoms**: `npm run generate` fails

**Solutions**:

1. Delete `.nuxt/` directory
2. Delete `node_modules/` and reinstall: `npm install`
3. Check for syntax errors in Vue components
4. Verify docs.json is valid

#### Dev Server Won't Start

**Symptoms**: Compilation errors or hanging

**Solutions**:

1. Kill existing node processes: `killall node`
2. Delete `.nuxt/`, `node_modules/`, and `package-lock.json`
3. Reinstall: `npm install`
4. Start fresh: `npm run dev`

## Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)

## Performance

### Metrics

- **Initial Load**: < 2 seconds
- **Page Navigation**: < 500ms
- **Search**: Real-time
- **Build Time**: ~30-60 seconds (depends on doc count)

### Optimization

- Static generation eliminates API calls
- Lazy loading for route components
- Minified CSS and JavaScript
- Gzip compression on GitHub Pages

## Contributing

This is the frontend application. For documentation content changes, contribute to the [technical-docs](https://github.com/Public-Health-Scotland/technical-docs) repository.

For frontend bugs or feature requests:

1. Create an issue in this repository
2. Follow the issue template
3. Include browser and version information

## Support

- Email: [phs.datascience@phs.scot](mailto:phs.datascience@phs.scot)
- GitHub Issues: [Create an issue](https://github.com/Public-Health-Scotland/knowledge-base/issues/new)
- Teams: [R User Group](https://teams.microsoft.com/l/team/19%3ae9f55a12b7d94ef49877ff455a07f035%40thread.tacv2/conversations?groupId=ec4250f9-b70a-4f32-9372-a232ccb4f713&tenantId=10efe0bd-a030-4bca-809c-b5e6745e499a)

## Related Repositories

- [technical-docs](https://github.com/Public-Health-Scotland/technical-docs) - Documentation content and build scripts
- [phsopendata](https://github.com/Public-Health-Scotland/phsopendata) - PHS open data platform

## License

This project is licensed under the MIT License - see the LICENSE file for details.
