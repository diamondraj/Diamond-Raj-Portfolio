# Diamond Tirthankar Raj · Engineering Portfolio

[**View live portfolio ↗**](https://diamond-raj.vercel.app/) · [Résumé](https://drive.google.com/drive/folders/1dSnYzU410GgaLNMToRUWBVe4cQZZ2IUt) · [One-page portfolio](assets/Diamond_Raj_Portfolio.pdf)

I built this site to show how my projects work. You can turn a sample meeting into assigned tasks, explore a Python function, and follow a four-cell battery pack as its charge levels converge.

<p align="center">
  <img src="assets/standnote.svg" width="32%" alt="StandNote.AI audio waveform and transcription">
  <img src="assets/assistant.svg" width="32%" alt="AI Code Assistant editor">
  <img src="assets/bms.svg" width="32%" alt="Four lithium-ion cells on a circuit board">
</p>

## 🚀 Features

- **Interactive projects** — Switch between inputs and results in three guided examples.
- **Résumé viewer** — Zoom in, download the PDF, or share it on supported devices.
- **Contact options** — Open Gmail, Outlook, or an email app, or copy my address.
- **Responsive layout** — Explore the site on a phone or desktop. The particle wave and rotating globe respect reduced-motion preferences.

## 🔍 Featured Projects

| Project | What to try |
| --- | --- |
| [StandNote.AI](https://github.com/diamondraj2574-cloud/StandNote-AI) | Select **Action items** to see who agreed to update the meeting invite and who will finish the audio tests. |
| AI Code Assistant | Switch from **Code** to **Explanation** to see why a charge gap of exactly one percentage point leaves balancing off. |
| EV Battery Management System | Compare the four cells at 0, 95 and 200 simulated seconds. The charge gap falls from 60 to 0.98 percentage points. |

The examples use sample text and recorded simulation results. Everything runs in the browser without API keys or model downloads.

## 📦 Project Structure

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Page content, project examples, résumé viewer and contact dialogs |
| [style.css](style.css) | Layouts, typography, focus styles and transitions |
| [main.js](main.js) | Navigation, project controls, résumé sharing and email options |
| [field.js](field.js) | Animated particle wave and star field |
| [network.js](network.js) | Globe projection, rotation and drag controls |
| [assets/](assets/) | Project illustrations, résumé preview and downloadable PDFs |
| [assets/fonts/](assets/fonts/) | Local font files and their licenses |

## ⚙️ Installation & Setup

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/diamondraj2574-cloud/Diamond-Raj-Portfolio.git
cd Diamond-Raj-Portfolio
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). On Windows, you can replace `python3` with `py`. No package installation or build step is required.

## 🧠 Tech Stack

- **Frontend** — HTML, CSS and vanilla JavaScript
- **Graphics** — Canvas 2D and SVG
- **Typography** — [Inter](assets/fonts/Inter-OFL.txt) and [Montserrat](assets/fonts/Montserrat-OFL.txt), bundled under the SIL Open Font License
- **Hosting** — [Vercel](https://diamond-raj.vercel.app/)

## 👨‍💻 Author

**Diamond Tirthankar Raj** · [GitHub](https://github.com/diamondraj) · [LinkedIn](https://www.linkedin.com/in/diamondraj/)
