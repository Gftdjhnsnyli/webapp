# NewsReader Web Version - Design & Logic Specification

This document outlines the requirements for porting the NewsReader Android App to a modern Web Application.

## 🎨 Visual Identity (Based on Android XML)
The website should mirror the "Clean & Modern" aesthetic of the mobile app.

### 1. Color Palette & UI Components
*   **Cards:** Articles should be displayed in white cards with `16px` rounded corners and a soft `elevation-2` shadow (Mapping: `rounded_white_background.xml`).
*   **Gradients:** Use a bottom-to-top black gradient (alpha 0% to 70%) on article images to ensure title readability (Mapping: `gradient_overlay.xml`).
*   **Chips:** Category filters should be "Pill" shaped with a light gray background and primary color text when selected (Mapping: `category_chip_background.xml`).

### 2. Layout (Responsive)
*   **Mobile:** Single column list view with a bottom navigation bar.
*   **Desktop:** 3-column masonry or grid layout with a persistent sidebar for categories.

## ⚙️ Functional Requirements
### 1. Data Fetching (GNews.io)
The web app must use the same logic found in `NewsViewModel.java`:
*   **Endpoint:** `https://gnews.io/api/v4/top-headlines`
*   **Search:** `https://gnews.io/api/v4/search?q={query}`
*   **Fields:** Display `image`, `title`, `description`, `source.name`, and `publishedAt`.

### 2. Authentication
*   **Sign Up:** Identical fields to `activity_sign_up.xml`: Full Name, Email, Password.
*   **Validation:** Client-side validation for email format and password length.

## 🛠 Tech Stack
*   **Framework:** React.js / Next.js
*   **Styling:** Tailwind CSS
*   **Icons:** Lucide-React or FontAwesome (to match `ic_instagram.xml`, etc.)
