<div align="center">

# 🥺 Apology Card 💌

**A playful, interactive, and beautifully animated romantic apology web application.**  
*Crafted for creating viral Instagram Reels, TikToks, and heartwarming personal surprises.*

[![License: MIT](https://img.shields.io/badge/License-MIT-pink.svg?style=for-the-badge)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-Live_on_Vercel-success?style=for-the-badge&logo=vercel)](https://apology-card-seven.vercel.app)
[![Vanilla JS](https://img.shields.io/badge/Vanilla_JS-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](script.js)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](index.html)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](style.css)
[![Responsive](https://img.shields.io/badge/Design-Mobile--First_9%3A16-ff69b4?style=for-the-badge)](#-mobile-first--reels-ready)

<br />

[🌐 **Live Demo**](https://apology-card-seven.vercel.app) • [Explore Features](#-features) • [State Flow](#-interactive-flow-diagram) • [Quick Start](#-getting-started) • [Customization](#-customization-guide) • [Author](#-author)

</div>

---

## 🌟 Highlights

- **Zero Dependencies**: 100% pure vanilla HTML5, CSS3, and JavaScript — no Node.js, no bundler, no build steps required.
- **Dynamic Dodging Mechanics**: Refusal buttons playfully evade clicks and cursor hovers, cycling through emotional and funny pleading responses.
- **Adaptive Button Sizing**: The forgiveness button grows progressively larger and more inviting as the user tries to decline.
- **Cascading Love Shower**: An interactive background particle effect showering custom love notes, glowing sparkles, and floating hearts.
- **Immersive Multi-State Themes**: Each emotional stage features its own tailored color palette, customized SVG illustrations, and bespoke CSS entrance animations.

---

## 🔀 Interactive Flow Diagram

The application guides the visitor through a branching emotional journey:

```mermaid
flowchart TD
    S1["Screen 1: The Gentle Ask<br/><i>'Are you still mad at me?'</i>"]
    S2["Screen 2: Heartfelt Reassurance<br/><i>'Are you really sure?'</i>"]
    SSad["Screen Sad: Pleading Tears<br/><i>'Please don't stay mad...'</i>"]
    SSuper["Screen Super Sad: On Bended Knee"]
    S3["Screen 3: Thank You for Forgiving Me ❤️"]

    S1 -- "No, I forgive you 🤍" --> S2
    S1 -- "Yes, a little 😔" --> SSad

    S2 -- "Yes, I truly forgive you ❤️ (button moves)" --> S2
    S2 -- "I don't know yet... 🤔" --> S1

    SSad -- "Okay, I forgive you ❤️ (button moves)" --> SSad
    SSad -- "Still a little hurt" --> SSuper

    SSuper -- "I need a moment (button moves)" --> SSuper
    SSuper -- "Okay, I forgive you! Don't cry ❤️" --> S3
    S3 -- "Love You to Infinity ∞ ❤️" --> Envelope["Sealed envelope and love rain"]
    Envelope -- "Open the letter" --> Letter["Dear Sona"]
    Letter -- "Start Again" --> S1
    Letter -- "Last Thing" --> Finale["Video or eye animation"]
    Finale -- "Finishes" --> Letter

    style S1 fill:#fff0f5,stroke:#ce8298,stroke-width:2px,color:#622735
    style S2 fill:#fff1f2,stroke:#fb7185,stroke-width:2px,color:#881337
    style SSad fill:#fff5f4,stroke:#d3969e,stroke-width:2px,color:#66333d
    style SSuper fill:#fff0f3,stroke:#c47487,stroke-width:2px,color:#6f293a
    style S3 fill:#fff5eb,stroke:#d69488,stroke-width:2px,color:#732234
```

---

## ✨ Screen-by-Screen Walkthrough

| Screen | Mood & Theme | Visual Elements | Interactive Behavior |
| :--- | :--- | :--- | :--- |
| **1. The Gentle Ask** | Baby Pink & Beige | Botanical foliage branches, garland, apology badge stickers | Initial question prompting if the user is still upset |
| **2. Reassurance** | Blush Rose & Romance | Heart-shaped corgi frame, cherry blossom petals, 3D typography | The Yes button moves on click or tap. “I don't know yet” returns to the first screen. |
| **3. Pleading Tears** | Beige & Dusty Pink | Melancholy rain clouds, animated teardrops, crying avatar | “Okay, I forgive you” moves on click or tap. “Still a little hurt” continues to the next screen. |
| **4. On Bended Knee** | Baby Pink & Deep Red | Weeping moon, heart bandages, crying avatar | “I need a moment” dodges. “Okay, I forgive you! Don't cry” opens the celebration. |
| **5. Celebration** | Warm Beige & Red | Heart balloons, garland, corgis | “Love You to Infinity” brings up a sealed envelope with love rain. |
| **6. Letter** | Cream paper & Red | Wax seal and unfolding letter | Open the envelope to read the letter, or choose “Start Again” after reading. |

---

## 📁 Repository Structure

```
Apology-Card/
├── gifs/
│   ├── pleading.gif          # Screen 1: Cute comedy bear pleading
│   ├── corgi.gif             # Screen 2: Adorable Welsh corgi puppy
│   ├── crying.gif            # Screen Sad: Emotional crying character
│   ├── zookiz.gif            # Screen Super Sad: Ppuyo bawling on bended knee
│   └── corgi-love.gif        # Screen 3: Corgi hugging and kissing celebration
├── .gitignore                # Clean development exclusion rules
├── index.html                # Semantic markup with embedded SVGs and meta tags
├── LICENSE                   # MIT Open Source License
├── README.md                 # Project documentation and showcase
├── script.js                 # State machine, evasion physics & particle effects
└── style.css                 # Modular CSS tokens, keyframe animations & responsive layout
```

---

## 🚀 Getting Started

### Local Setup (No Dependencies Required)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/saklincodes/Apology-Card.git
   cd Apology-Card
   ```

2. **Run in your browser:**
   - Double-click `index.html` to open it directly in any browser.
   - Or launch with VS Code's **Live Server** extension for real-time live reload.

---

## 📱 Mobile-First & Reels Ready

This web application was specifically crafted with social media content creation in mind:

1. Open `index.html` on your mobile device or open Developer Tools (`F12`) and toggle device toolbar (`Ctrl + Shift + M`) set to **375×812** or **390×844** (9:16 aspect ratio).
2. Record your screen while clicking or tapping through the emotional options.
3. Show off the dodging refusal button and the final celebration climax.
4. Export the clip to Instagram Reels, TikTok, or YouTube Shorts and pair it with your favorite romantic audio track!

---

## 🎨 Customization Guide

- **Edit the letter** by replacing or adding paragraphs inside `id="letter-message"` in [index.html](index.html). The letter grows with your message, and readers can scroll to the buttons.
- **Add your Last Thing video** by placing `last-thing.mp4` next to `index.html`. The finale fits the whole clip into a 9:16 reel frame, assembles the first frame with a 2.5-second ASCII scatter animation, then plays the clip once. If the file is unavailable, the page plays a built-in ASCII eye animation. “Skip” and the end of playback both return to the open letter.
- **Soundtrack** uses the supplied “Zeher” MP3 in `background-music.mp3`. The card starts the track quietly, and the finale fades to the 2:17 cue at the first moving ASCII frame. Returning to the letter fades back in at the previous position. “Start Again” rewinds to the beginning, and the player remembers a manual pause.

You can easily personalize this card for your partner or friend:

- **Change Messages & Text**: Open [index.html](index.html) and modify the heading titles (`<h1>`) and subtitles (`<p class="apology-sub">`).
- **Personalize GIFs**: Replace any file in the `gifs/` folder with your own favourite animated characters or stickers.
- **Custom Love Rain Phrases**: Edit the `lovePhrases` array in [script.js](script.js) to add inside jokes, nicknames, or personal memories:
  ```javascript
  const lovePhrases = [
    "I love you so much! ❤️",
    "You are my favorite person ✨",
    "Best friends forever 🥺",
    "Always and forever 💕"
  ];
  ```

---

## 🛠️ Tech Stack & Architecture

- **Markup**: HTML5 with semantic tags, accessible ARIA attributes, and inline SVG vector assets.
- **Styling**: Vanilla CSS3 using CSS Custom Properties (tokens), 3D perspective transforms, flexbox, and GPU-accelerated keyframe animations.
- **Logic**: Modern ES6+ JavaScript utilizing state-driven DOM manipulation, dynamic bounding rect collision avoidance, and procedural particle generation.
- **Typography**: [Quicksand](https://fonts.google.com/specimen/Quicksand) (Clean Modern UI) & [Caveat](https://fonts.google.com/specimen/Caveat) (Playful Handwritten Accents).

---

## 🤝 Contributing

Contributions, feedback, and star ratings are warmly welcomed!

1. Fork the Project (`gh repo fork saklincodes/Apology-Card` or via GitHub UI).
2. Create your Feature Branch (`git checkout -b feature/CreativeNewFeature`).
3. Commit your Changes (`git commit -m "Add creative new animation feature"`).
4. Push to the Branch (`git push origin feature/CreativeNewFeature`).
5. Open a Pull Request.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for full details.

---

## 👤 Author

**saklincodes**
- GitHub: [@saklincodes](https://github.com/saklincodes)

<div align="center">
  <sub>Made with ❤️ and endless apologies. If this project brought a smile to your face, consider leaving a ⭐!</sub>
</div>
