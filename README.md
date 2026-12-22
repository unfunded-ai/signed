<p align="center"><img src="docs/sample.webp" alt="A certificate of authenticity for Red Line at Midnight by Alex Rowan" width="340"></p>

<h1 align="center">Signed</h1>

<p align="center"><b>A certificate of authenticity for your artwork, ready to sign, in two minutes.</b></p>

<p align="center"><a href="https://unfunded.ai/signed/"><b>unfunded.ai/signed</b></a> · Use it now, nothing to install · Any web browser</p>

---

A collector who buys an original expects a certificate. Most artists make one in a word processor, retype the facts every time, and end up with something that does not look like it came from a serious studio. Templates online ask for an account, add a watermark, or want a subscription.

**Signed makes one clean, classic certificate.** The photograph of the work, title, year, medium, size, your name and a line for your signature. Letter or A4, upright or lying down. Type the facts, add a photograph, print the certificate and sign it by hand.

It is drawn in your own browser, so nothing you type or add ever leaves your computer.

## What it does

- **One artwork, one certificate.** Title, year, medium, materials, size and an inventory number if you keep one.
- **The photograph on the page.** The front of the work, centred, at the size of a print.
- **Your name and your studio.** Studio name, website and city, only if you want them.
- **A line for your signature,** with the place and date beside it. You sign by hand, the way it should be.
- **Letter or A4,** upright or lying down. The preview shows exactly what prints.
- **Nothing is guessed.** The facts print exactly as you type them.

## Use it

Open [Signed](https://unfunded.ai/signed/). To use it offline, choose **Code**, then **Download ZIP**. Unzip the folder and open `index.html`. Keep the files together.

1. Fill in the artwork and artist details. Choose **Add photograph** and select a JPEG, PNG or WebP image.
2. Choose **US Letter** or **A4**, then **Portrait** or **Landscape**. Check the preview.
3. Choose **Print now** to open the print window or **Download the PDF** to keep a copy. Sign your printed certificate by hand.
4. After downloading, choose **Make another certificate** to keep your artist details and date for the next work.

Download any copies you want before leaving or reloading the page. On a shared computer, choose **Finish and clear** to clear your details and photograph from Signed. The original photograph and downloaded PDFs remain on the device.

See the [illustrated guide](https://unfunded.ai/signed/setup/).

## What is here

`index.html` is the certificate maker on its own. `signed.js` draws the live preview and the PDF, with [jsPDF](https://github.com/parallax/jsPDF) (MIT). `assets/` and `fonts/` are the unfunded.ai styles and typefaces. `assets/print.js` prepares the same certificate for printing.

On unfunded.ai itself, Cloudflare counts page views, without cookies, and opening Signed, making a PDF and printing each ask for one empty address (`/opened/signed`, `/count/signed-pdf`, `/count/signed-print`), so they can be counted. Nothing you typed is in it. A copy anywhere else does neither. How unfunded.ai counts: [Privacy](https://unfunded.ai/license/#privacy).

---

<p align="center"><a href="https://unfunded.ai/signed/"><b>unfunded.ai/signed</b></a> · <a href="https://unfunded.ai/apps/">All the apps</a> · <a href="https://unfunded.ai/journal/">Journal</a> · <a href="LICENSE">License</a></p>

<p align="center">Free for artists (PolyForm Noncommercial 1.0.0, with one added permission): use it to show and sell your own work; read it, change it, share it, just don't sell the app.<br>Made at <a href="https://unfunded.ai"><b>unfunded.ai</b></a>. Real software by one person. AI writes the code: <a href="https://unfunded.ai/about/">how it is made</a>.</p>
