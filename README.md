<p align="center">
    <a href="https://github.com/Maxxxxior" rel="noopener">
        <img width=200px height=200px src="https://raw.githubusercontent.com/Maxxxxior/maxxxxior.github.io/main/public/assets/images/github_pfp.svg" style="border-radius: 20%; background: #000;" alt="Maxxxxior logo">
    </a>
</p>

<h3 align="center">Vencord Custom Text Gradients Plugin</h3>

<div align="center">

  [![Version](https://img.shields.io/github/v/release/Maxxxxior/Vencord-Custom-Text-Gradients-Plugin?style=for-the-badge&display_name=tag&color=red)](https://github.com/Maxxxxior/Vencord-Custom-Text-Gradients-Plugin/releases/latest)
  [![License](https://img.shields.io/badge/License-GPL--3.0-blue.svg?style=for-the-badge)](https://www.gnu.org/licenses/gpl-3.0.html)

</div>

<div align="center">
    <a href="https://vencord.dev/" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/Vencord-Plugin-7289DA?style=for-the-badge&logo=discord&logoColor=white" alt="Vencord" /></a>
    <a href="https://react.dev/" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" /></a>
    <a href="https://www.typescriptlang.org/" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
    <a href="https://developer.mozilla.org/docs/Web/CSS" target="_blank" rel="noopener noreferrer"><img src="https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS" /></a>
</div>

---

<p align="center">
    A modular text gradient animator plugin for <a href="https://vencord.dev/">Vencord</a> with user-customizable JSON presets.<br>
    Designed and coded entirely by <a href="https://github.com/Maxxxxior">@Maxxxxior</a>.
</p>

<p align="center">
    <img width="100%" src="assets/coolAndAwesomePlugin.webp" alt="CustomTextGradients Banner">
</p>

## 📝 Table of Contents
- [About](#about)
- [Preview](#preview)
- [Features](#features)
- [How It Works](#how-it-works)
- [Configuration JSON Format](#configuration-json-format)
- [Built Using](#built-using)
- [License](#license)
- [Author](#author)

## 🧐 About <a name="about"></a>
**CustomTextGradients** is a client-side plugin for the Vencord Discord mod. It allows you to transform regular text into beautifully animated, multi-colored gradients based on regex matching rules. 

Unlike static text themes, this plugin brings chat to life by processing messages reactively as they appear, utilizing state-of-the-art CSS `@property` interpolations for ultra-smooth performance.

## 📺 Preview <a name="preview"></a>
<p align="center">
    <img src="assets/awesomePlugin.webp" alt="Plugin Showcase Demo" width="450px">
</p>

## ✨ Features <a name="features"></a>
- **Dynamic Regex Matching:** Automatically applies gradient effects to specified words, phrases, or complex expressions (e.g., `uwu`, `rainbow`, custom patterns).
- **Customizable JSON Presets:** Full control over configuration directly from Vencord settings via an multiline JSON textarea editor.
- **Backup Actions:** Easily **Export** your configuration to a `.json` file or **Import** your custom presets back.
- **Hardware Accelerated Animations:** Uses native CSS transitions (`@property` syntax) to cycle colors seamlessly without lagging your Discord client.

## 🛠️ How It Works <a name="how-it-works"></a>
The plugin listens to changes in the Discord chat container using a `MutationObserver`. When a text node matches a predefined regex pattern from your JSON file, it wraps that exact match in a custom `<span>` tag. 

A dynamically computed CSS style block assigns unique animation properties (`@keyframes`, `--vc-[id]-pos` variables) to animate the gradient positioning infinitely.

## ⚙️ Configuration JSON Format <a name="configuration-json-format"></a>
You can completely customize your effects inside the plugin settings. Here is an example schema of the presets structure:

```json
[
  {
    "id": "custom-neon",
    "name": "Neon Theme",
    "pattern": "\\b(neon|cyberpunk)\\b",
    "flags": "gi",
    "colors": ["#00ff00", "#ff00ff", "#00ffff"],
    "duration": "3s"
  }
]
```

### Parameter breakdown:
* `id`: Unique identifier used for CSS class generation.
* `name`: Friendly display name for the preset.
* `pattern`: Valid JavaScript Regular Expression string. 
  > ⚠️ **Important RegExp Behaviors to Keep in Mind:**
  > * **Escaping Backslashes:** Always double-escape special shortcuts (e.g., use `\\b` for word boundaries, `\\s` for spaces, or `\\d` for digits), because JSON strings unescape `\` natively.
  > * **Omitting Word Boundaries (`\\b`):** If you remove `\\b` (e.g., changing `\\b(neon)\\b` to just `(neon)`), the effect will trigger **inside** other words, but **only the matched part will animate**. For example, typing `polyneon` or `neons` will still animate *only* the `neon` fragment, leaving the rest of the word with standard styling.
  > * **Using Character Classes `[a-zA-Z]`:** Adding this allows you to match specific letters. Combined with a quantifier like `[a-zA-Z]*` (as seen in the `femboy` preset), it will match the base word plus any suffixes (e.g., `femboy`, `femboys`, `femboyish` will all animate entirely).
  > * **Handling Polish Suffixes `[aeęy]`:** You can use character classes to handle Polish grammar and word inflections. For example, `\\bgr[aeęy]?\\b` will perfectly match and animate words like `gra`, `gre`, `grę` or `gry`.
  > * **Matching Spaces `\\s` (Multi-word Phrases):** Using `\\s` allows you to match spaces and create effects for entire phrases. For example, `\\b(cyber\\s?punk)\\b` or `\\bcyber\\s+punk\\b` will style the phrase `cyber punk` even with spaces between the words.
  > * **Using the Asterisk `*` Quantifier:** The `*` means "0 or more times". Be careful: a standalone `*` is an invalid regex syntax error and will crash the preset parser (logged in console). It must always follow a character or group (like `.*` or `[a-z]*`).
* `flags`: Regex flags (typically `gi` for global, case-insensitive).
* `colors`: Array of HEX/RGB color strings that form the gradient wave.
* `duration`: Animation cycle length (e.g., `3s`, `6s`). Set to `"0s"` to disable motion.

## ⛏️ Built Using <a name="built-using"></a>
- [Vencord API](https://vencord.dev/) - Discord client modification framework
- [React](https://react.dev/) - Settings UI rendering components
- [TypeScript](https://www.typescriptlang.org/) - Type safety and structural definition
- [CSS Custom Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/@property) - Background gradient positioning and styling

## ⚖️ License <a name="license"></a>
This project is licensed under the **GPL-3.0-or-later License** - see the [LICENSE](LICENSE) file for details.

## ✍️ Author <a name="author"></a>
- [@Maxxxxior](https://github.com/Maxxxxior) - Design & Full Implementation
- Built with love 💜

<p align="center">
    <i>Copyright © 2026 Created by <a href="https://github.com/Maxxxxior">@Maxxxxior</a> • <a href="mailto:Maksymilian.Podlecki@gmail.com">Maksymilian.Podlecki@gmail.com</a></i>
</p>