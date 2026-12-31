# Khulna to Koyra – 3D Local Bus Simulator (Prototype)

## চালানোর নিয়ম
1. এই ফোল্ডারের সব ফাইল GitHub repository-র root-এ আপলোড করুন।
2. Repository → Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
3. HTTPS GitHub Pages URL Chrome-এ খুলুন।
4. Three.js CDN ব্যবহৃত হওয়ায় প্রথমবার ইন্টারনেট লাগবে।
5. Chrome menu → Add to Home screen / Install app দিয়ে PWA ইনস্টল করুন।

## গুরুত্বপূর্ণ ম্যাপ নোট
এই প্রোটোটাইপে RHD-এর Z7604 Betgram–Tala–Paikgachha–Koyra road-এর প্রকাশিত Linear Referencing Point থেকে নির্বাচিত GPS পয়েন্ট ব্যবহার করা হয়েছে। RHD তালিকায় এই অংশের chainage 0.000–64.600 km; শুরু Betgram এবং শেষ Koyra Bazaar। তাই এটি এখনো খুলনা শহর থেকে Betgram পর্যন্ত সংযোগসহ সম্পূর্ণ Khulna–Koyra রুট নয়। বাস্তব রাস্তার মাঝের বাঁকগুলো আরও ঘন OSM/RHD geometry দিয়ে উন্নত করতে হবে।

## Google Apps Script
`Code.gs` ঐচ্ছিক স্কোর-সংরক্ষণ API। Apps Script project-এ পেস্ট করে Web App হিসেবে deploy করতে হবে। এই prototype-এ score POST integration এখনো যুক্ত করা হয়নি।

## সীমাবদ্ধতা
এটি প্রথম playable 3D prototype: সাধারণ geometric bus, simplified roadside scenery, selected route points। এটি এখনো পূর্ণাঙ্গ বাস সিমুলেটর নয়; traffic, passenger AI, detailed bus model, actual road width/terrain, full Khulna connector এবং offline CDN caching পরবর্তী কাজ।


## Version 2
বাসের মডেল বড় ও উজ্জ্বল করা হয়েছে, চারপাশের জানালা/চাকা যোগ হয়েছে এবং ক্যামেরা বাসের পেছনে আরও দূরে রাখা হয়েছে। Service worker registration-ও যুক্ত।
