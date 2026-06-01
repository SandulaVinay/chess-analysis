# WolfChessCoach 🐺

A premium mobile Android chess learning and PGN analysis app inspired by Dr. Wolf.

## Features
- **Interactive Lessons**: Learn piece movement, tactics, and openings with step-by-step guidance.
- **Coach Wolf AI**: Get real-time tips and move-by-move analysis powered by Gemini 2.5 Flash.
- **PGN Analysis**: Paste or upload your games for a comprehensive breakdown and accuracy report.
- **Premium Design**: Dark mode aesthetics with gold highlights and haptic feedback.

## Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npx expo start
   ```
3. Set your Gemini API Key in the **Settings** tab.

## APK Build Instructions (Windows/Android)

1. **Install EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```
2. **Login to Expo**:
   ```bash
   eas login
   ```
3. **Configure Build**:
   Ensure `eas.json` is present (already configured in this repo).
4. **Build the APK**:
   ```bash
   eas build -p android --profile preview
   ```
5. **Download & Install**:
   - Go to [expo.dev](https://expo.dev) -> Your Project -> Builds.
   - Download the `.apk` file.
   - Transfer to your Android device and install (enable "Unknown Sources").

## Free Web Deployment (GitHub Pages)

This repository includes a GitHub Actions workflow that exports the Expo web
app and deploys it to GitHub Pages for free.

1. Create an empty GitHub repository and push this project to it.
2. In the GitHub repository, open **Settings** -> **Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Push to `main` or `master`, or run the workflow manually from the
   **Actions** tab.

The deployed URL will be `https://YOUR_USERNAME.github.io/YOUR_REPOSITORY/`.

## Tech Stack
- React Native (Expo SDK 51)
- Expo Router
- Chess.js (Logic)
- react-native-chessboard (UI)
- Google Gemini API (AI Coaching)
- Expo Secure Store & AsyncStorage (Data)
