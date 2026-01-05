# LovePDF Clone 🚀

A powerful, full-stack PDF manipulation suite built with the latest modern web technologies. This project effectively replicates key functionalities of popular PDF tools, offering a seamless, high-performance user experience.

![LovePDF Clone Demo](/preview.png) <!-- Replace with actual screenshot if available -->

## ✨ Features

- **PDF Manipulation**:
  - **Merge PDF**: Combine multiple PDF files into one.
  - **Split PDF**: Extract pages or split documents.
  - **Compress PDF**: Optimize file size without losing quality.
- **Conversion Tools**:
  - **JPG to PDF**: Convert images to PDF documents.
  - **PDF to JPG**: Extract images from PDF pages.
  - **PDF to Word**: Convert PDFs to editable DOCX files.
  - **Word to PDF**: Convert documents to PDF.
- **Authentication**: Secure user login/signup via NextAuth.js (Google OAuth & Email).
- **Payments**: Stripe integration for premium subscriptions.
- **User Dashboard**: Manage files, view history, and update profile settings.
- **Responsive Design**: Fully optimized for Desktop, Tablet, and Mobile.
- **High Performance**: Server-side rendering and efficient file processing.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) & [Shadcn/UI](https://ui.shadcn.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) (via [Neon](https://neon.tech/))
- **ORM**: [Prisma](https://www.prisma.io/)
- **Queue System**: [Redis](https://redis.io/) & [BullMQ](https://docs.bullmq.io/) (for heavy processing)
- **Authentication**: [Auth.js (NextAuth)](https://authjs.dev/)
- **Payments**: [Stripe](https://stripe.com/)
- **Deployment**: [Vercel](https://vercel.com/)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm / yarn / pnpm / bun
- PostgreSQL database (Local or hosted like Neon)
- Redis instance (Local or hosted like Upstash)

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ChinmayHarish/ilovepdfclone.git
   cd ilovepdfclone
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Set up Environment Variables**:
   Copy `.env.example` to `.env` and fill in your credentials.
   ```bash
   cp .env.example .env
   ```

4. **Initialize Database**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the app.

## 🌍 Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@host:port/db?sslmode=require"

# Auth
AUTH_SECRET="your-super-secret-key"
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"

# Redis (for BullMQ)
REDIS_URL="redis://localhost:6379"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

## 🐳 Docker Support

Run the entire stack with Docker Compose:

```bash
docker-compose up --build -d
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
