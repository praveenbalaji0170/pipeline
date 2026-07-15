/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        industrial: {
          bg: "#0B0F19",       // Deep dark slate / coal black
          panel: "#161D30",    // Carbon slate panel background
          border: "#25314C",   // Subtle steel blue borders
          text: "#E2E8F0",     // Sleek white-gray text
          muted: "#64748B",    // Steel-gray muted text
          accent: "#10B981",   // Pipeline green (active/operational)
          warn: "#F59E0B",     // Warning amber (valve/maintenance)
          danger: "#EF4444",   // Shutdown red
          oil: "#A78BFA",      // Violet / oil color
          gas: "#06B6D4",      // Cyan / gas blue
          lpg: "#3B82F6",      // Blue / LPG
          lng: "#10B981"       // Green / LNG
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
