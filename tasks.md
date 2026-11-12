# Fitness Tracker Project - Execution Roadmap

## Theme & Styling Rules (Applies to Frontend)
- Dark mode primary background: Pure black (`bg-black` / `#0a0a0a`) and dark slate cards (`bg-zinc-900`).
- Accent color: Vibrant electric orange (`text-orange-500`, `bg-orange-500`, `border-orange-500`) or neon green (`text-emerald-500`, `bg-emerald-500`). Use clean Tailwind CSS styling.

---

## PART 1: Backend Development (Node.js, Express, MongoDB)

### Task 1.1: Project Initialization & Server Setup
- Initialize Node.js project inside the `/backend` folder.
- Install dependencies: `express`, `mongoose`, `dotenv`, `cors`, `bcryptjs`, `jsonwebtoken`.
- Create `server.js` with Express middleware and a secure MongoDB connection using Mongoose.

### Task 1.2: Database Models (Mongoose Schemas)
Create a `models/` directory with the following schemas:
- **User.js**: username, email, password (hashed), profilePicture, createdAt.
- **Workout.js**: userId (ObjectId reference), title, category (Strength/Cardio), exercises (Array: name, sets, reps, weight), date, notes.
- **Nutrition.js**: userId, mealType (Breakfast, Lunch, Dinner, Snack), foodItems (Array: name, quantity), calories, macros (protein, carbs, fats), date.
- **Progress.js**: userId, weight, bodyMeasurements, date.

### Task 1.3: Authentication & User Routes
Create `routes/authRoutes.js` and `controllers/authController.js`:
- `POST /api/auth/register`: Register new user with hashed password.
- `POST /api/auth/login`: Authenticate user and return a JWT token.
- `GET /api/auth/profile`: Protected route to fetch logged-in user details.

### Task 1.4: Core Functional APIs
Create routes and controllers for:
- **Workouts (`/api/workouts`)**: CRUD endpoints (GET all, POST new, DELETE, UPDATE) restricted to the authenticated user.
- **Nutrition (`/api/nutrition`)**: CRUD endpoints to log and query daily meals and calorie intake.
- **Progress (`/api/progress`)**: Endpoints to save and fetch historical body weight and measurements for analytics.

---

## PART 2: Frontend Development (React & Tailwind CSS)

### Task 2.1: Frontend Setup & Routing
- Initialize React app (via Vite) inside the `/frontend` folder with Tailwind CSS and `react-router-dom`.
- Set up global Axios configuration with JWT token interceptors.
- Establish theme config: Black background with orange/green accents.

### Task 2.2: Authentication Pages
- Build responsive Login and Register pages with form validation.
- Store JWT token securely in localStorage and manage user authentication state.

### Task 2.3: Dashboard View
- Build a central Dashboard page (`/dashboard`) showing:
  - Welcome banner with user profile summary.
  - Recent workouts list.
  - Today's nutrition and calorie intake summary cards.

### Task 2.4: Workout Logger & Nutrition Tracker Modules
- **Workout Page (`/workouts`)**: Interface to create, view, and delete custom workout routines with dynamic set/rep inputs.
- **Nutrition Page (`/nutrition`)**: Interface to log daily meals categorized by breakfast, lunch, dinner, and snacks with macro counters.

### Task 2.5: Progress Analytics & Data Export
- **Progress Page (`/progress`)**: Implement charts (using Recharts) to visualize weight changes and lifting progression over time.
- Add basic export features (CSV/Report summary) for user records.