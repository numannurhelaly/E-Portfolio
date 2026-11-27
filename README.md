# Numan Nur Helaly: Portfolio

Plain HTML, CSS and JavaScript. Works on GitHub Pages with no build step.
The site has a light and a dark mode (button in the top bar). It remembers the visitor's choice.

## 1. Receive messages in your email (do once)
1. Open https://web3forms.com and enter `numan.nur.helaly@gmail.com`.
2. They email you an **Access Key**.
3. Open `js/config.js`, paste the key between the quotes after `web3formsKey:`, save and upload.

## 2. Add your projects  (file: `js/projects.js`)
- Paste your FoodFlow repository link in `foodflowRepo`.
- To add a project, copy the example block inside `projects`, remove the `//` at the start of each line, and fill it in.
- Put the project picture in `img/projects/` and write its path in `image`.
- Clicking a project card opens its GitHub repository in a new tab.

## 3. Photos beside "About me"
The photos swap automatically. To add one, put the file in `img/` and add one more `<img>` line
inside `<div class="slides">` in `index.html` (copy the existing line, change `src` and `alt`).

## 4. Other changes
- Text for every section is in `index.html`.
- Resume: replace `Numan-Nur-Helaly-Resume.pdf` with a new PDF of the same name.
