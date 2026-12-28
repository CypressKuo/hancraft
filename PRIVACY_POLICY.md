# Privacy Policy for HanCraft

Last updated: December 28, 2026

HanCraft ("we", "our", or "the extension") is an open-source browser extension for Chrome and Safari (macOS) that converts Simplified and Traditional Chinese web pages locally with customizable domain rules and dictionaries.

We take your privacy seriously. This Privacy Policy describes how HanCraft handles user information.

---

## 1. Information Collection and Usage

**HanCraft does not collect, store, track, or share any personal information or browsing activity.**

- **No Personal Data**: We do not collect names, email addresses, IP addresses, location data, or device identifiers.
- **No Browsing History**: We do not track or record the web pages you visit or the text converted on them.
- **No Analytics / Telemetry**: HanCraft does not include any third-party tracking scripts, analytics tools, or advertising libraries.

---

## 2. Local Storage Usage

HanCraft uses the browser's local storage API (`browser.storage.local`) under a single key (`hancraft_config`) solely to store your preferences on your device:

- Conversion behavior (`autoMode`, `defaultDirection`, `convertStandard`, `convertTitle`, `dynamicObserve`)
- Domain/URL rules and blacklist entries (`rules`)
- Custom dictionary and protected terms (`customDict`)

This configuration data is stored locally within your browser and is never transmitted to external servers or third parties.

---

## 3. Permissions & Network Communications

- **`storage`**: Used exclusively to persist `hancraft_config` locally.
- **`activeTab`**: Used when you open the extension popup to read the active tab's hostname and send conversion/restore commands to that tab.
- **Host Permissions (`<all_urls>`)**: Used strictly inside your browser to read and convert visible text nodes according to your rules or manual actions.

HanCraft runs entirely offline on your device using bundled OpenCC dictionaries (`opencc-js`). It does not initiate any external network requests or transmit any data across the internet.

---

## 4. Changes to This Privacy Policy

If we ever update this Privacy Policy, the revised version will be published in this repository with an updated date.

---

## 5. Contact & Support

If you have any questions or feedback regarding this Privacy Policy or HanCraft, please open an issue on our GitHub repository:

👉 **[https://github.com/CypressKuo/hancraft/issues](https://github.com/CypressKuo/hancraft/issues)**
