# 🩺 AI-Powered Skin Disease Classifier

A full-stack web application that uses Deep Learning to detect and classify different types of skin diseases from images. This project combines a **Flask (Python)** backend with a **React (Vite + TypeScript)** frontend to provide a seamless user experience.

![Project Screenshot](https://via.placeholder.com/800x400?text=Skin+Disease+Classifier+Screenshot)

## 🚀 Features

-   **Deep Learning Classification**: Identification of 7 distinct skin lesion classes.
-   **Real-time Inference**: Fast predictions using a pre-trained CNN model.
-   **Dual Input Support**: Upload images from your device or capture directly via webcam.
-   **Accessibility**: Integrated Text-to-Speech (TTS) announces the diagnosis results.
-   **Modern UI**: Responsive and clean interface built with Tailwind CSS.

## 🧠 Methodology & Model Architecture

This project utilizes **Transfer Learning** with the **MobileNet** architecture. MobileNet is a lightweight Convolutional Neural Network (CNN) designed for mobile and embedded vision applications. It uses depthwise separable convolutions to significantly reduce the number of parameters and computation latency while maintaining high accuracy.

**Key Technical Details:**
-   **Base Model**: MobileNet (pre-trained on ImageNet).
-   **Input Shape**: 224x224x3 pixels.
-   **Preprocessing**: Pixel value normalization [0, 1].
-   **Output Layer**: Dense layer with Softmax activation (7 units) for multi-class classification.
-   **Frameworks**: TensorFlow 2.x / Keras.

### Supported Classes
1.  Actinic Keratoses (Solar Keratoses) or intraepithelial Carcinoma (Bowen’s disease)
2.  Basal Cell Carcinoma
3.  Benign Keratosis
4.  Dermatofibroma
5.  Melanoma
6.  Melanocytic Nevi
7.  Vascular skin lesion

## 🛠️ Tech Stack

### Backend
-   **Language**: Python 3.13+
-   **Framework**: Flask
-   **ML Libraries**: TensorFlow, Keras, NumPy
-   **Server**: Flask Development Server (Werkzeug)

### Frontend
-   **Framework**: React 18
-   **Build Tool**: Vite
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS
-   **Icons**: Lucide React

## 📂 Project Structure

```
project/
├── app.py                 # Flask Backend Entry Point
├── modelnew.json          # Model Architecture
├── modelnew.h5            # Model Weights
├── static/                # Static files storage
├── frontend/              # React Frontend Directory
│   ├── src/               # React Source Code
│   ├── public/            # Public Assets
│   ├── package.json       # Frontend Dependencies
│   └── vite.config.ts     # Vite Configuration
└── README.md              # Project Documentation
```

## ⚡ Getting Started

### Prerequisites
-   [Python 3.8+](https://www.python.org/downloads/)
-   [Node.js 16+](https://nodejs.org/)

### 1. Backend Setup

Open a terminal in the root directory:

```bash
# Create a virtual environment (optional but recommended)
python -m venv .venv

# Activate the virtual environment
# Windows:
.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the Flask server
python app.py
```
_The backend runs on `http://localhost:5000`_

### 2. Frontend Setup

Open a new terminal and navigate to the `frontend` folder:

```bash
cd frontend

# Install Node modules
npm install

# Start the development server
npm run dev
```
_The frontend typically runs on `http://localhost:5173`_

## 🏃‍♂️ One-Click Run Script (Windows)

For convenience, you can use the included `start_app.bat` script to launch both the backend and frontend simultaneously.

1.  Create a file named `start_app.bat` in the root folder.
2.  Paste the script provided below.
3.  Double-click `start_app.bat` to run the project.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1.  Fork the Project.
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the Branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
