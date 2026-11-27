# কনসালটিং ওয়েবসাইট + অ্যাডমিন ড্যাশবোর্ড

Business Consulting ও Digital Marketing-এর জন্য প্রিমিয়াম ব্যক্তিগত ব্র্যান্ড ওয়েবসাইট। পুরো কনটেন্ট সম্পাদনার জন্য সাথে আছে একটা অ্যাডমিন ড্যাশবোর্ড (CMS)। সম্পূর্ণ ফ্রি Cloudflare সার্ভিসে চলে।

## কোথা থেকে শুরু করবেন
1. **লাইভ করতে:** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
   - Windows → পদ্ধতি A (GitHub, শুধু ব্রাউজার লাগে)
   - Mac/Linux → পদ্ধতি B (`deploy-mac.command` / `deploy-mac-linux.sh`)
2. **ওয়েবসাইট ম্যানেজ করতে:** [docs/ADMIN_GUIDE.md](docs/ADMIN_GUIDE.md)
3. **সমস্যা হলে:** [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)
4. **ব্যাকআপ:** [docs/BACKUP_AND_RESTORE.md](docs/BACKUP_AND_RESTORE.md)
5. **খরচ ও লিমিট:** [docs/COST_REPORT.md](docs/COST_REPORT.md)
6. **ডেভেলপারদের জন্য:** [docs/TECHNICAL.md](docs/TECHNICAL.md)

## যা আছে
**পাবলিক ওয়েবসাইট:** Home, About, Services (প্রতিটির আলাদা পেজ), Projects/Case studies (গ্যালারি সহ), Blog (ক্যাটাগরি, সার্চ, ট্যাগ, রিলেটেড পোস্ট, শেয়ার বাটন), Contact (ফর্ম, WhatsApp, ইমেইল, সোশ্যাল), Book a consultation (বুকিং রিকোয়েস্ট ফর্ম + ঐচ্ছিক Calendly)। মোবাইল-ফ্রেন্ডলি, SEO (sitemap, robots, Open Graph, structured data)।

**অ্যাডমিন ড্যাশবোর্ড (`/admin`):** পরিসংখ্যান, বুকিং ও মেসেজ ইনবক্স (স্ট্যাটাস, নোট, সার্চ, ফিল্টার), হোমপেজ ও About এডিটর, Services/Projects/Blog/Testimonials/FAQ/Categories-এর পূর্ণ CRUD, ছবি আপলোড (অটো কমপ্রেশন), রিচ-টেক্সট এডিটর, মিডিয়া লাইব্রেরি, ওয়েবসাইটের নাম/লোগো/ফেভিকন/রঙ/যোগাযোগ/SEO সেটিংস, অ্যাকাউন্ট ও পাসওয়ার্ড।

**নমুনা কনটেন্ট:** সার্ভিস, FAQ আর ব্লগ পোস্টগুলো ব্যবহারযোগ্য খসড়া। কেস স্টাডি, টেস্টিমোনিয়াল আর অ্যাচিভমেন্টের সংখ্যাগুলো স্পষ্টভাবে "Sample" চিহ্নিত। লাইভ করার আগে এগুলো বদলান বা মুছুন।

## English summary
Next.js 16 + TypeScript + Tailwind on Cloudflare Workers Free (OpenNext adapter), Cloudflare D1 database, Workers KV image storage (no payment card required). Secure custom auth (peppered PBKDF2, hashed session tokens, rate limiting). One-command, idempotent deploy script (`npm run deploy`) and a GitHub Actions workflow. See `docs/TECHNICAL.md`.
