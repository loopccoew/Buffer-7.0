Team name: Data Crafters

Khushee Dengale 
Sanjana Bhat
Mrugakshi Kulkarni
Nidhi Shah

An algorithmic, mathematically-driven comparison engine designed to eliminate data asymmetry in online shopping, travel, and food delivery. 

## 🚨 Problem Statement
Consumers today suffer from **Data Asymmetry** and **Cognitive Overload**. 
When shopping online, comparing flights, or ordering food, the "Listed Price" is almost never the actual price. Users have to mentally calculate delivery fees, dynamic surge pricing, hidden bank offers, and platform-specific coupons across dozens of tabs to find the best deal. 

Furthermore, users weigh factors differently (e.g., someone might pay ₹50 more to get a product 3 days faster). Existing platforms force users to manually filter and sort, leaving them vulnerable to bad deals and buyer's remorse.

**CompareAll** solves this by programmatically normalizing disparate data vectors (Price, Speed, Quality) and dynamically surfacing the mathematically optimal "True Best Pick" across multiple platforms instantly.

---

## 🧠 Data Structures & Algorithms Used

This project heavily utilizes DSA to ensure real-time performance without page reloads, even when handling complex matrices of unstructured data.

### 1. Prefix Trie (Autocomplete Search)
* **Use Case:** Universal search bar predicting queries across Products, Flights, and Food.
* **Algorithm:** Instead of performing a linear `O(N * M)` string match over thousands of listings, the search queries a Prefix Trie.
* **Complexity:** `O(m)` where `m` is the length of the search prefix. Extremely fast and highly scalable for massive catalogs.

### 2. Multi-variate Normalization (Smart Score Engine)
* **Use Case:** Comparing apples to oranges (e.g., Price vs. Delivery Days).
* **Algorithm:** The engine scales entirely different variables into a normalized `0 to 1` range. It then applies a dynamic Weighted Average based on the user's live slider inputs.
* **Complexity:** `O(N)` linear time calculation applied in-memory.

### 3. Greedy Sorting (Best Pick Algorithm)
* **Use Case:** Instantly surfacing the absolute best platform choice.
* **Algorithm:** Once the Smart Scores are calculated, a Greedy Sort is applied to rank the array of listings. 
* **Complexity:** `O(N log N)` ensures that the optimal deal bubbles to the top immediately whenever a user adjusts their priority weights.

### 4. Hash Maps / Dictionaries (Regret Shield & Polling)
* **Use Case:** State tracking for purchased items and aggregating group votes.
* **Algorithm:** 
    * **Regret Shield:** Uses Hash Maps with Product IDs as keys for `O(1)` constant-time lookups to instantly verify if a price has dropped below a user's purchase price.
    * **Group Polling:** Maintains a frequency map of votes to dynamically adjust the Smart Score weights based on the aggregated group priority.

---

## ✨ Features
* **Universal Search:** Auto-detects category (Electronics, Travel, Food) based on query semantics.
* **Real Cost Calculator:** Extracts coupons and adds delivery fees to reveal the true final price.
* **Dynamic Weight Sliders:** Users control the algorithm by prioritizing Price, Rating, or Speed.
* **Regret Shield Tracker:** Monitors past purchases and alerts users if prices drop within the return window.
* **Algorithmic Transparency Panel:** Real-time DSA reporting logging execution times and algorithm paths.
* **Glassmorphism UI:** Premium, dynamic aesthetics built entirely with Vanilla CSS.

---

## 🛠️ Tech Stack
* **Frontend:** React, Vite
* **Styling:** Vanilla CSS (CSS Variables, Glassmorphism)
* **Icons:** Lucide React
* **Routing:** React Router DOM

## 🚀 Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd <repository-name>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **View the app:**
   Open `http://localhost:5173` in your browser.


## Project Video
[CompareAll ](https://drive.google.com/drive/folders/1hApVd3xcEogNA_opPAhq_d7IV8TpmZjC?usp=sharing)

