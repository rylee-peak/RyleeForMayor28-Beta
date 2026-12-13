/** @type {import('tailwindcss').Config} */
module.exports = {
  // Scan all HTML pages and campaign.js (for dynamic modals, search, toasts & skeletons)
  content: [
    "./*.html",
    "./campaign.js"
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#1B285F",
          deep: "#111A42",
          light: "#293A82",
          muted: "#3A4A8C"
        },
        campaignYellow: {
          DEFAULT: "#F2C94C",
          hover: "#E4B833",
          soft: "#F9E6A2"
        },
        ivory: {
          DEFAULT: "#F9F9F4",
          warm: "#F1F0E4"
        }
      },
      fontFamily: {
        display: ['"kensington"', "Anton", "Impact", "sans-serif"],
        heading: ['"halyard-display"', "system-ui", "-apple-system", "sans-serif"],
        sans: ['"halyard-text"', "system-ui", "-apple-system", "sans-serif"]
      },
      boxShadow: {
        "editorial-navy": "6px 6px 0px #1B285F",
        "editorial-yellow": "6px 6px 0px #F2C94C",
        "editorial-sm": "4px 4px 0px #1B285F"
      }
    }
  },
  plugins: []
};