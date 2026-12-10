# priyanshu.co

My personal website and blog built with Next.js, featuring my writing, journey, tech stack, workspace setup, and curated
bookmarks.

## ✨ Features

- **📝 Writing** - Local Markdown blog posts with interactive visuals and RSS
- **💬 Ask** - Zero-vector-DB BM25 RAG assistant backed by `content/knowledge/`
- **🗂️ Projects & Journey** - Featured work and career timeline
- **🛠️ Stack, Workspace & Books** - Tools, desk setup, and reading list
- **🔖 Bookmarks** - Curated collections synced from Raindrop.io, with AI-moderated public submissions
- **📊 Analytics** - Bot-filtered view counts with Supabase and Vercel Analytics
- **🎨 Modern UI** - Clean, responsive design with Tailwind CSS v4 and Radix UI

## 🗂️ Project Structure

- `/` — Home page
- `/writing` — Blog listing page
- `/writing/[slug]` — Individual blog posts (Markdown-based)
- `/ask` — AI Q&A assistant grounded in `content/knowledge/`
- `/projects` — Featured projects
- `/journey` — Career timeline
- `/stack` — Tech stack and tools
- `/workspace` — Desk setup and gear
- `/books` — Reading list
- `/bookmarks` — Bookmarks organized by category
- `/bookmarks/[slug]` — Category-specific bookmarks from Raindrop
- `/writing.xml` & `/bookmarks.xml` — RSS feeds
- `/api` — API routes (`chat`, `views`, `posts`, `submit-bookmark`, `revalidate`)

## 🚀 Running Locally

```bash
# Clone the repository
git clone https://github.com/404priyanshu/priyanshu.co.git
cd priyanshu.co

# Install dependencies
bun install

# Run development server
bun dev
```

The site will be available at `http://localhost:3000`.

This project is Bun-only. Commit `bun.lock` whenever dependencies change and do not commit npm, Yarn, or pnpm lockfiles.

## 🔧 Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Supabase (view counts & bookmark submissions)
SUPABASE_URL=your_supabase_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key  # view counts
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key  # bookmark submissions

# Raindrop (bookmarks)
RAINDROP_TOKEN=your_raindrop_token
NEXT_REVALIDATE_SECRET=your_revalidate_secret

# /ask chat assistant (OpenAI or Groq)
CHAT_PROVIDER=openai # or groq
OPENAI_API_KEY=your_openai_api_key
# GROQ_API_KEY=your_groq_api_key
# CHAT_MODEL=gpt-5.4-mini
# CHAT_REASONING_EFFORT=low

# Bookmark submission moderation (optional — TypeSafe AI / Jev)
TYPESAFE_API_KEY=your_typesafe_api_key

# Optional: enable view tracking locally
# ENABLE_LOCAL_ANALYTICS=true
```

## 📝 Adding Blog Posts

Blog posts are written in Markdown and stored in `content/writing/`. The scaffold command creates valid frontmatter,
copies supplied assets, and adds reusable figure snippets:

```bash
bun run blog:new -- \
  --slug your-post-slug \
  --title "Your Post Title" \
  --description "A short search and social description." \
  --asset /absolute/path/to/optional-image.svg
```

Then edit `content/writing/your-post-slug.md` and validate it:

```bash
bun run blog:check -- your-post-slug
```

Use `bun run blog:verify` when shared article rendering or custom interactive visuals change. See
[`content/README.md`](content/README.md) for media examples and the complete publishing workflow.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org) (App Router) & React 19
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com)
- **UI Components**: [Radix UI](https://www.radix-ui.com) / [shadcn/ui](https://ui.shadcn.com)
- **Content**: Local Markdown (`content/writing/` & `content/knowledge/`)
- **AI**: OpenAI / Groq (`/ask` chat) & TypeSafe AI (bookmark moderation)
- **Bookmarks**: [Raindrop.io](https://raindrop.io)
- **Database**: [Supabase](https://supabase.com)
- **Deployment**: [Vercel](https://vercel.com)
- **Package Manager**: [Bun](https://bun.sh)

## 🧪 Scripts & Build

```bash
# Run unit tests
bun test

# Test /ask retrieval for a question
bun run knowledge:check -- "What did he build with RAG?"

# Lint
bun run lint

# Build the production version
bun run build

# Start production server
bun start
```

## 🚢 Deployment

This project is deployed on [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import the repository in Vercel
3. Add environment variables
4. Deploy!

Vercel will automatically deploy on every push to the main branch.

## 📄 License

Feel free to fork this project and make it your own! If you use this code:

- Give credit where it's due
- Don't directly copy without modifications
- Share your learnings with others

Built with inspiration from the open-source community.

## 🤝 Contributing

Found a bug or have a suggestion? Feel free to open an issue or submit a pull request!

## 📫 Contact

- Website: [priyanshu.co](https://priyanshu.co)
- GitHub: [@404priyanshu](https://github.com/404priyanshu)
- Twitter: [@404priyanshu](https://twitter.com/404priyanshu)

---

Made with ❤️ by Priyanshu Singh
