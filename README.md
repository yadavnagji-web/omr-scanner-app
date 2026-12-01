# OMR Sheet Reader Pro (ZipGrade 100-Question Form V2)

A production-ready Optical Mark Recognition (OMR) evaluation system built with **FastAPI**, **OpenCV**, **NumPy**, **PyMuPDF**, and **React + TypeScript + Tailwind CSS**.

The system is calibrated for the official **ZipGrade 100-Question Form V2** sheet (`ZipGrade100QuestionV2.pdf`).

---

## 🌟 Key Features

1. **Exact ZipGrade Form V2 Calibration**:
   - 100 questions (5 options: A, B, C, D, E) arranged in 4 vertical columns:
     - Column 1: Q1 – Q20
     - Column 2: Q21 – Q40
     - Column 3: Q41 – Q70
     - Column 4: Q71 – Q100
   - 9-digit Student ZipGrade ID grid (digits 0–9 in each column) read directly via OMR bubble detection (no OCR required).
   - Name, Class, and Quiz header extraction.
   - Master Answer Key bubble detector.

2. **OpenCV 4-Point Homography & Alignment**:
   - Detects the 4 black square alignment corner markers plus 2 side calibration markers.
   - Perspective correction warps scanned sheets, phone photographs, skewed scans, or rotated sheets to a standardized coordinate canvas (`1600 × 2156` px).
   - Invariant to scanner DPI, orientation, and camera perspective distortions.
   - **Manual 4-Point Alignment Fallback**: If a sheet marker cannot be auto-detected (e.g. extreme angle/glare), teachers can click the 4 corners directly in the interactive modal.

3. **High-Precision Bubble Darkness & Marking Logic**:
   - Measures circular ROI `fill_score = darkPixelsInsideBubble / totalBubbleArea` with adaptive thresholding.
   - Excludes printed circle borders and letters (`A-E`).
   - Categorizes answers into:
     - `SINGLE` (A, B, C, D, E) with confidence score (0–100%).
     - `BLANK` (unattempted question).
     - `MULTIPLE` (two or more filled options).
     - `REVIEW` (ambiguous/smudged pencil mark requiring teacher confirmation).

4. **Interactive Teacher Dashboard & Review System**:
   - Bilingual UI support: **English** and **हिन्दी (Hindi)** toggle.
   - Real-time visual overlay on the original scanned sheet:
     - 🟢 **Green circle**: Correct student answer
     - 🔴 **Red circle with cross**: Wrong student answer
     - 🟠 **Orange outline**: Expected answer from Answer Key
     - ⚪ **Gray**: Blank
   - **Manual Answer Correction**: Teachers can click any question to override detected bubbles; score, percentage, and pass/fail recalculate automatically.

5. **Multi-Page & Bulk PDF Processing**:
   - Asynchronous background task queue processes 10, 100, or 500-page PDFs without freezing the browser.
   - First-page template verification before bulk execution.
   - Live progress indicator showing processed count, success, review, and failures.

6. **Comprehensive Analytics & Exports**:
   - **Excel Export (`.xlsx`)**: 2 detailed sheets (`Student Results` + `Question Analysis` with option frequency counts and difficulty ratings).
   - **CSV Export (`.csv`)**: Full tabular student results.
   - **Printable Student PDF Reports**: Formatted student report cards with performance breakdown using ReportLab.
   - **Browser Print**: Printable layout for teachers.

7. **Built-in Synthetic Test Generator**:
   - Programmatically simulates realistic student sheets with ground truth to test:
     - Normal pencil/pen marks
     - Light pencil fills
     - Dark ink pen
     - Double-marked / multiple answers
     - Blank sheets
     - Skewed camera photos
     - Multi-page 5/10/25-page PDFs

---

## 📁 Project Structure

```
d:/New Projects/
├── backend/
│   ├── main.py                     # FastAPI REST API & static file server
│   ├── omr/
│   │   ├── alignment.py            # OpenCV corner marker detection & perspective warp
│   │   ├── bubble_reader.py        # Adaptive thresholding & fill scoring
│   │   ├── student_id.py           # 9-digit ZipGrade ID OMR bubble detector
│   │   ├── detector.py             # Full OMR processing orchestrator
│   │   ├── scoring.py              # Grading engine & visual overlay renderer
│   │   ├── synthetic_test.py       # Stress testing & synthetic sheet generator
│   │   └── templates/
│   │       └── zipgrade100.json    # Calibrated normalized coordinate map
│   ├── database/
│   │   ├── db.py                   # SQLite storage (Exams, Results, AnswerKeys, Batches)
│   │   └── omr.db                  # Database file
│   └── exports/
│       ├── excel_export.py         # OpenPyXL 2-sheet workbook generator
│       ├── csv_export.py           # CSV generator
│       └── pdf_export.py           # ReportLab printable student score report
├── src/
│   ├── components/
│   │   ├── Navigation.tsx          # Top bar with English/Hindi toggle
│   │   ├── Dashboard.tsx           # Overview cards, score distribution chart
│   │   ├── OMRScanner.tsx          # Single/bulk upload, first-page verifier, progress
│   │   ├── ResultsTable.tsx        # Filterable results table with actions
│   │   ├── StudentDetailModal.tsx  # Scanned sheet with visual overlay layer
│   │   ├── ManualCorrectionModal.tsx # Teacher answer review & correction
│   │   ├── ManualAlignmentModal.tsx # 4-point corner marker clicker
│   │   ├── AnswerKeyEditor.tsx     # 100-question answer key editor & CSV import
│   │   ├── QuestionAnalysis.tsx    # Item analysis & distractor distribution
│   │   ├── SettingsModal.tsx       # Scoring rules & darkness threshold controls
│   │   ├── SyntheticTestModal.tsx  # Synthetic test generator
│   │   └── TemplateView.tsx        # Template specs & reference preview
│   ├── services/
│   │   └── omrApi.ts               # API client
│   ├── types/
│   │   └── omr.ts                  # TypeScript interfaces
│   ├── utils/
│   │   └── translations.ts         # English and Hindi localization strings
│   ├── App.tsx                     # Main React application
│   └── main.tsx                    # React DOM entrypoint
├── public/
│   ├── ZipGrade100QuestionV2.pdf   # Reference PDF template
│   └── template_preview_300dpi.png # Master 300 DPI template render
├── tests/
│   └── test_omr_system.py          # 12-point automated integration test suite
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Python**: 3.10+ (Tested on Python 3.12)
- **Node.js**: 18+ (Tested on Node 22+)
- **System**: Windows, macOS, or Linux

---

### Step 1: Install Python Dependencies

```powershell
pip install fastapi uvicorn opencv-python-headless numpy pillow pymupdf openpyxl reportlab
```

---

### Step 2: Install Frontend Dependencies

```powershell
npm install
```

---

### Step 3: Run the Application

#### Option A: Unified Production Mode (FastAPI serves both API and React UI)

Build the frontend once:
```powershell
npm run build
```

Start the FastAPI server:
```powershell
python backend/main.py
```
Open **[http://127.0.0.1:8000](http://127.0.0.1:8000)** in your browser.

#### Option B: Development Mode (with Hot Module Reload)

1. Start FastAPI backend on port 8000:
   ```powershell
   python backend/main.py
   ```
2. In a second terminal, start Vite dev server:
   ```powershell
   npm run dev
   ```
   Open **[http://localhost:5173](http://localhost:5173)**. All `/api/*` calls are automatically proxied to port 8000.

---

## 🧪 Running the Automated Test Suite

Run the 12-point automated test suite:
```powershell
python tests/test_omr_system.py
```

Tests include:
1. API Health Check
2. Template Verification (100 questions, 9-digit Student ID, marker coordinates)
3. Answer Key Configuration
4. Synthetic Sheet Generation
5. Page 1 OMR Recognition (Accuracy, scores, bubble detection)
6. Manual Answer Correction & Automatic Score Recalculation
7. Bulk 5-Page Multi-page PDF Scan
8. Filtered Results Retrieval
9. Dual-Sheet Excel (`.xlsx`) Export
10. CSV Export
11. Printable Student PDF Report Generation
12. Analytics & Item Response Analysis

---

## ⚙️ Calibration & Threshold Configuration

### How Coordinates Are Normalized

Coordinates are stored in `backend/omr/templates/zipgrade100.json` as normalized floating-point ratios `(norm_x, norm_y)` relative to the 4 corner alignment markers:
- `(0.0, 0.0)` is the center of the **Top-Left** marker.
- `(1.0, 0.0)` is the center of the **Top-Right** marker.
- `(0.0, 1.0)` is the center of the **Bottom-Left** marker.
- `(1.0, 1.0)` is the center of the **Bottom-Right** marker.

When any sheet is processed, OpenCV computes a 4-point homography transform:
```python
M = cv2.getPerspectiveTransform(detected_corners, standard_canvas_corners)
warped = cv2.warpPerspective(image, M, (1600, 2156))
```
Every bubble pixel coordinate is mapped as:
```python
px = int(PADDING + norm_x * GRID_WIDTH)
py = int(PADDING + norm_y * GRID_HEIGHT)
```

### Darkness Thresholds

Configured in `Settings` or `zipgrade100.json`:
- `emptyThreshold` (default `0.18`): Bubbles with fill ratio below this are treated as empty.
- `filledThreshold` (default `0.40`): Bubbles with fill ratio above this are treated as marked.
- `ambiguousThreshold` (default `0.28`): Bubbles in the border region are flagged for teacher review.
- `confidenceThreshold` (default `70%`): Questions with confidence below this flag as `REVIEW`.

---

## 📊 Scoring & Answer Key Setup

Teachers can set the answer key in two ways:
1. **Interactive UI**: Navigate to the **Answer Key** tab and click options A, B, C, D, or E.
2. **CSV Import**: Upload a CSV file in the format:
   ```csv
   Question,Answer
   1,A
   2,C
   3,B
   ```
Configure custom scoring in the **Settings** tab:
- Marks per correct answer (e.g. `+1.0` or `+4.0`)
- Negative marking per wrong answer (e.g. `0.0`, `-0.25`, `-1.0`)
- Marks for blank/unattempted questions
- Passing percentage threshold (default `40%`)
