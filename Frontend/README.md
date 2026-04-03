# React Frontend

This is the user interface for the Land Registry dApp. It connects to the Backend API and interacts with the Blockchain using MetaMask.

## Prerequisites
- Node.js (v18+)
- [MetaMask Browser Extension](https://metamask.io/) installed and configured.

## Setup & Installation

**1. Install dependencies**
Open your terminal in this folder and run:
```bash
npm install
```
This installs packages like React, Vite, Tailwind CSS, Lucide-React, and Ethers.js.

**2. Environment Variables**
No `.env` file is strictly required out of the box because the frontend makes API calls via hardcoded backend URLs (e.g. `http://localhost:5000/api`). 


**3. Run the Development Server**
Start the frontend interface:
```bash
npm run dev
```

The application will start on exactly **`http://localhost:3000`** (we configured Vite to run on Port 3000 to avoid conflicts).

## Connecting MetaMask
1. Open MetaMask and click "Add Network" manually.
2. Setup the local network:
   - **RPC URL:** `http://127.0.0.1:7545` (if using Ganache) or `http://127.0.0.1:8545` (if using Hardhat)
   - **Chain ID:** `1337` (Ganache) or `31337` (Hardhat)
   - **Currency Symbol:** ETH
3. Import one of your local test accounts using a Private Key provided by Ganache/Hardhat so you have test ETH.
