/** @type {import("tailwindcss").Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          500: "#22c55e",
          700: "#15803d",
          900: "#14532d"
        },
        skyline: {
          50: "#ecfeff",
          100: "#cffafe",
          300: "#67e8f9",
          500: "#06b6d4",
          700: "#0e7490",
          900: "#164e63"
        },
        sand: {
          100: "#fef3c7",
          300: "#fcd34d",
          500: "#f59e0b"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(15, 23, 42, 0.08)",
        glow: "0 0 0 1px rgba(6, 182, 212, 0.2), 0 20px 40px rgba(6, 182, 212, 0.15)"
      },
      animation: {
        "fade-in": "fadeIn 0.7s ease-out",
        "rise-in": "riseIn 0.6s ease-out",
        pulseSoft: "pulseSoft 1.6s ease-in-out infinite"
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" }
        },
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.75" }
        }
      }
    }
  },
  plugins: []
};
