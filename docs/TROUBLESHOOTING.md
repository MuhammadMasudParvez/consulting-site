# সমস্যা সমাধান (Troubleshooting)

## ডিপ্লয় করার সময়

### GitHub Actions-এ লাল ক্রস (❌)
লগ দেখতে Actions → ব্যর্থ রান → **deploy** → **Deploy to Cloudflare** খুলুন। লাল লেখাগুলো পড়ুন:

| লেখায় যা আছে | সমাধান |
|---|---|
| `Authentication error`, `code: 10000`, `Invalid API Token` | `CLOUDFLARE_API_TOKEN` ভুল বা অসম্পূর্ণ। নতুন টোকেন বানিয়ে GitHub Secret আপডেট করুন (DEPLOYMENT.md, ধাপ A2)। |
| `code: 7403`, `not authorized`, D1 সংক্রান্ত | টোকেনে **Account → D1 → Edit** অনুমতি নেই। টোকেন এডিট করে যোগ করুন। |
| `account id`, `More than one account` | `CLOUDFLARE_ACCOUNT_ID` সিক্রেট ঠিক আছে কিনা দেখুন। |
| `workers.dev subdomain` | Cloudflare ড্যাশবোর্ডে Workers & Pages একবার খুলে একটা subdomain বেছে নিন, তারপর আবার Run workflow দিন। |
| `npm ci` এ ত্রুটি | `package-lock.json` ফাইলটা আপলোড হয়েছে কিনা দেখুন। |

ঠিক করার পর: Actions → Deploy website → **Run workflow**।

### Actions ট্যাবে "Deploy website" দেখা যাচ্ছে না
`.github/workflows/deploy.yml` ফাইলটা আপলোড হয়নি। DEPLOYMENT.md-এর "যদি .github ফোল্ডার আপলোড না হয়" অংশ দেখুন।

### নিজের কম্পিউটারে স্ক্রিপ্ট: `node is not recognized` / `command not found: node`
Node.js ইনস্টল হয়নি। https://nodejs.org থেকে LTS ইনস্টল করে কম্পিউটার রিস্টার্ট দিন।

### Windows-এ বিল্ড ব্যর্থ
এটা পরিচিত সমস্যা। Next.js-এর টুলস Windows-এ পুরোপুরি নির্ভরযোগ্য না। পদ্ধতি A (GitHub) ব্যবহার করুন।

---

## ওয়েবসাইটে

### "Something went wrong" বা Error 500
সাধারণত ডাটাবেস টেবিল তৈরি হয়নি। ডিপ্লয় আবার চালান (GitHub: Run workflow, অথবা স্ক্রিপ্ট আবার চালান)। এতে টেবিল তৈরি/আপডেট হবে।

### Error 1102: "Worker exceeded resource limits"
ফ্রি প্ল্যানে প্রতি রিকোয়েস্টে CPU-র সময়সীমা ১০ মিলিসেকেন্ড। সাইটটা এই সীমার মধ্যে থাকার জন্যই হালকা করে বানানো। মাঝে মাঝে একটা-দুটো রিকোয়েস্টে এটা দেখালে পেজ রিফ্রেশ করুন। নিয়মিত দেখালে:
- খুব লম্বা ব্লগ পোস্ট কয়েকটা ছোট পোস্টে ভাগ করুন।
- এক পেজে খুব বেশি আইটেম থাকলে কিছু Hide করুন।
- Cloudflare ড্যাশবোর্ড → consulting-site → **Metrics** দেখুন।

### সাইট পুরো দিন বন্ধ, Error 1027 বা "limit exceeded"
দিনে ১ লক্ষ রিকোয়েস্টের ফ্রি লিমিট পার হয়েছে (খুব বেশি ভিজিটর বা বট)। বাংলাদেশ সময় সকাল ৬টায় (00:00 UTC) লিমিট আবার শুরু হয়। কোনো বিল আসবে না।

### ছবি আপলোড হচ্ছে না
- ছবি ২৫ MB-এর কম কিনা দেখুন। JPG/PNG/WebP ব্যবহার করুন।
- "Storage is full": Media library → **Delete unused** দিন।
- ফ্রি প্ল্যানে দিনে ১,০০০টা পর্যন্ত আপলোড/মোছা যায়।

### Calendly ক্যালেন্ডার দেখাচ্ছে না
লিংকটা `https://calendly.com/…` দিয়ে শুরু হতে হবে। Calendly-তে ইভেন্টটা চালু (active) আছে কিনা দেখুন।

### Google বা ফেসবুকে লিংক শেয়ার করলে ভুল ঠিকানা আসে
Website identity → **Website address** ঘরে সঠিক ঠিকানা দিন।

---

## লগইন

### পাসওয়ার্ড ভুলে গেছি
এতে শুধু অ্যাডমিন অ্যাকাউন্ট মুছবে। ওয়েবসাইটের কনটেন্ট সব থাকবে।

**পদ্ধতি B (কম্পিউটার) ব্যবহার করলে:** প্রজেক্ট ফোল্ডারে টার্মিনাল খুলে লিখুন:
```
npm run reset-admin
```
`YES` লিখে Enter দিন। নতুন setup code দেখাবে। `/admin/setup` এ গিয়ে আবার অ্যাকাউন্ট খুলুন।

**পদ্ধতি A (GitHub) ব্যবহার করলে:**
1. Cloudflare ড্যাশবোর্ড → **Storage & Databases** → **D1** → `consulting-db` → **Console**।
2. এটা পেস্ট করে **Execute** দিন:
   ```
   DELETE FROM admin_sessions; DELETE FROM admin_users; DELETE FROM rate_limits;
   ```
3. GitHub → Settings → Secrets → `SETUP_CODE` আপডেট করে নতুন কোড দিন।
4. Actions → Deploy website → **Run workflow**।
5. `/admin/setup` এ নতুন কোড দিয়ে অ্যাকাউন্ট খুলুন।

### "Too many attempts"
৫ বার ভুল পাসওয়ার্ড দেওয়া হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।

### "No setup code is configured" বা "AUTH_PEPPER secret is missing"
ডিপ্লয় আবার চালান। স্ক্রিপ্ট নিজেই এগুলো তৈরি করবে।

> **সতর্কতা:** Cloudflare-এ `AUTH_PEPPER` নামের সিক্রেট কখনো মুছবেন না বা বদলাবেন না। বদলালে বর্তমান পাসওয়ার্ড আর কাজ করবে না (তখন "পাসওয়ার্ড ভুলে গেছি" প্রক্রিয়া চালাতে হবে)।
