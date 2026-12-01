# Eventora — Event Consultant Management & Rental System

এটি আপনার DBMS Project Proposal অনুযায়ী তৈরি একটি Next.js + JavaScript/TypeScript + MySQL + Prisma starter application। UI responsive এবং light theme।

## যা কাজ করছে
- Customer/Provider registration ও login (hashed password + HTTP-only session cookie)
- Role-based access checks
- Category-wise listings, search, listing details
- Provider listing create
- Date overlap check সহ booking request
- Provider/Admin booking status update API
- Payment record API (এটি payment gateway নয়; কেবল DBMS payment record)
- Completed booking-এর পরে review API
- Guest count ভিত্তিক budget estimator
- Dashboard, 12টি relational Prisma model

## 1) প্রয়োজনীয় সফটওয়্যার
- Node.js LTS (Node 20.9+)
- VS Code
- MySQL Server (শুধু MySQL client/Workbench থাকলে server-ও install/start থাকতে হবে)
- Postman

## 2) Project চালু করা
1. ZIP extract করুন। VS Code খুলে `event-consultant-system` folder ওপেন করুন।
2. VS Code → Terminal → New Terminal।
3. চালান: `npm install`
4. MySQL Server চালু করুন। MySQL Workbench-এ নতুন SQL tab খুলে চালান:
   ```sql
   CREATE DATABASE event_rental_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
5. `.env.example` ফাইল copy করে `.env` নামে রাখুন। `DATABASE_URL`-এ আপনার MySQL username/password বসান। যেমন:
   `mysql://root:আপনারপাসওয়ার্ড@localhost:3306/event_rental_db`
   Password-এ `@`, `#`, `/` থাকলে URL encode করতে হবে।
6. `.env`-এর `JWT_SECRET`-কে লম্বা random secret দিয়ে বদলান।
7. Terminal-এ চালান:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   npm run dev
   ```
8. Browser-এ `http://localhost:3000` খুলুন।

## 3) Demo account
Seed চালালে demo provider তৈরি হবে:
- Email: `provider@eventora.demo`
- Password: `demo1234`

এটি শুধু local classroom demo-র জন্য। Public deployment-এর আগে demo password বদলান/ডেমো user মুছে ফেলুন। Customer account `/register` থেকে বানান। Provider account-ও registration form-এ select করা যায়। Admin account আপাতত নিরাপত্তার জন্য public registration-এ নেই; MySQL Workbench-এ role `ADMIN` করে আলাদা admin user তৈরি করুন অথবা seed script পরিবর্তন করুন।

## 4) Database দেখা
- VS Code terminal: `npx prisma studio`
- Browser: `http://localhost:5555`
- অথবা MySQL Workbench-এ `event_rental_db` schema expand করুন।

## 5) Postman API testing
Import করুন `postman/Eventora.postman_collection.json`। Collection variable `baseUrl` default `http://localhost:3000`। প্রথমে Register/Login request পাঠান; cookie Postman-এ সংরক্ষিত হবে। এরপর Listings/Bookings test করুন।

## 6) Vercel deployment
1. GitHub-এ account খুলে এই folder-এর project একটি নতুন repository-তে push করুন। `.env` কখনো GitHub-এ push করবেন না।
2. Production MySQL database নিন (যেমন managed MySQL provider)। Vercel serverless-এর জন্য database-এ public/TLS connection ও connection pooling provider-এর নির্দেশনা অনুসরণ করুন। Laptop-এর `localhost` database Vercel থেকে access করা যাবে না।
3. Vercel → Add New → Project → GitHub repository Import। Framework Next.js auto-detect হবে।
4. Vercel Project → Settings → Environment Variables-এ `DATABASE_URL`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL` যোগ করুন।
5. Deploy করুন। তারপর Vercel-এর production environment-এ schema তৈরি করতে local secure machine থেকে production `DATABASE_URL` ব্যবহার করে `npx prisma db push` চালান, অথবা migration workflow ব্যবহার করুন। Seed প্রয়োজন হলে production database-এ সচেতনভাবে `npm run db:seed` চালান।
6. Vercel redeploy করুন। পাওয়া `https://...vercel.app` link যেকোনো মোবাইলে খুলবে।

## 7) গুরুত্বপূর্ণ সীমাবদ্ধতা / পরবর্তী কাজ
এই ZIP একটি runnable academic MVP/starter। Proposal-এর 12টি core relational table আছে। Real bKash/Nagad/card payment, SMS/email, real AI budget model, live chat, image upload storage, wishlist, provider payout approval, complete admin UI এবং advanced calendar এখনও production-ready ভাবে যুক্ত নয়। Payment endpoint কেবল payment record রাখে—টাকা নেয় না। Budget calculator heuristic estimate, AI নয়। Listing image field-এ আপাতত image URL দিতে হয়। Production-এ deploy করার আগে security review, validation, rate limiting, backups, HTTPS, admin provisioning এবং real payment gateway integration আবশ্যক।

## Database tables (12)
User, Category, Listing, ListingImage, ItemDetails, VehicleDetails, ServiceDetails, EventPackage, Booking, EventBooking, Payment, Review.
