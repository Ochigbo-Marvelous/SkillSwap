# 🎓 SkillSwap: Peer-to-Peer Learning Platform
**A Full-Stack Skill Exchange Marketplace for Students.**

SkillSwap is a decentralized learning ecosystem designed to empower students. Instead of paying for expensive courses, users can "barter" their expertise. A Computer Engineering student can teach Python in exchange for a Design student teaching Figma or UI/UX principles.

---

## 🌟 Key Features
- **Secure Authentication:** User login and signup powered by Supabase Auth (Email & Magic Link).
- **Skill Marketplace:** A dynamic directory of skills with real-time search and category filtering (Coding, Design, Music, etc.).
- **Swap Lifecycle Management:** Full request-response flow allowing users to Accept or Decline incoming swap requests.
- **Direct Communication:** Automatic WhatsApp link generation for accepted swaps to facilitate easy coordination.
- **Peer Review System:** A reputation-based system where students rate and review each other after successful knowledge exchanges.
- **Responsive Design:** A sleek, mobile-first interface built with Tailwind CSS and smooth interactions via Framer Motion.

---

## 🛠️ Tech Stack
| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), TypeScript |
| **Styling** | Tailwind CSS, Lucide React (Icons) |
| **Animation** | Framer Motion |
| **Backend/DB** | Supabase (PostgreSQL, Auth, RLS) |
| **Deployment** | Vercel |

---

## ⚙️ Detailed Setup & Installation

Follow these steps to get a local copy of the project up and running:

### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/skillswap.git](https://github.com/your-username/skillswap.git)
cd skillswap


2. Install Project Dependencies
Bash
npm install


3. Database Schema Setup (Supabase)
Login to your Supabase Dashboard, open the SQL Editor, and run the following script to initialize your database tables and views:

SQL
-- Create Skills Table
create table skills (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id),
  user_name text,
  title text,
  description text,
  category text,
  whatsapp_link text,
  portfolio_link text,
  created_at timestamp with time zone default now()
);

-- Create Swaps Table
create table swaps (
  id uuid default gen_random_uuid() primary key,
  skill_id uuid references skills(id),
  sender_id uuid references auth.users(id),
  sender_name text,
  receiver_id uuid references auth.users(id),
  skill_title text,
  status text default 'pending',
  created_at timestamp with time zone default now()
);

-- Create Reviews Table
create table reviews (
  id uuid default gen_random_uuid() primary key,
  swap_id uuid references swaps(id),
  reviewer_id uuid references auth.users(id),
  user_id uuid references auth.users(id),
  rating integer check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamp with time zone default now()
);

-- Create Ratings View for the Marketplace
create or replace view user_ratings as
  select 
    user_id,
    avg(rating)::numeric(2,1) as avg_rating,
    count(id) as total_reviews
  from reviews
  group by user_id;



4. Configure Environment Variables
Create a file named .env.local in the root directory of the project and add your Supabase credentials:

Code snippet
NEXT_PUBLIC_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here


5. Run the Application
Bash
npm run dev
The application will be available at http://localhost:3000.

📂 Project Organization
Plaintext
├── app/
│   ├── dashboard/      # User metrics and quick actions
│   ├── marketplace/    # Skill discovery and swap request logic
│   ├── sessions/       # Management of active and incoming swaps
│   └── profile/        # Personal skill listings and account settings
├── components/         # Reusable UI elements (Modals, Cards, Sidebar)
├── utils/              # Supabase client and helper functions
└── public/             # Static assets and branding
Developed by Ochigbo Marvelous Ondugbe Full-stack Software Developer | Computer Science Finalist