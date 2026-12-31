# Running JS files in VSCode

- **Created:** 2026-12-30T13:44:10.098225Z
- **Updated:** 2026-12-30T13:44:14.062262Z
- **Messages:** 2

---

## User

i have two files in js and test.js in vscode, how to run it?

---

## Claude

**1. Install Node.js** (if you haven't) from nodejs.org, then restart VS Code. Check it in the terminal with `node -v`.

**2. Open your folder** using File → Open Folder, and choose the folder that contains both files.

**3. Open the terminal** with Terminal → New Terminal.

**4. Run a file** with `node` and its name. I'll assume your other file is called `index.js`, so use your actual name:

```bash
node index.js
node test.js
```

To run one after the other, use `node index.js && node test.js`.

**If one file uses code from the other**, you only need to run the file doing the importing. For example:

```js
// index.js
function add(a, b) {
  return a + b;
}
module.exports = { add };
```

```js
// test.js
const { add } = require('./index');
console.log(add(2, 3)); // 5
```

Then run `node test.js`.

If your files are part of a web page (they use `document` or `window`), Node won't work for them. Link them in an HTML file with `<script src="..."></script>` and open it in a browser.

If you get an error, paste it here along with your code.

---
