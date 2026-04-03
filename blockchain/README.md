# Blockchain (Smart Contracts)

This folder contains the Solidity smart contracts that power the Land Registry NFTs and Marketplace, along with deployment scripts.

## Prerequisites
- Node.js (v18+)
- Local Blockchain Network: [Ganache Desktop](https://trufflesuite.com/ganache/) or simply run a Hardhat node.

## Setup & Installation

**1. Install dependencies**
Open your terminal in this folder and run:
```bash
npm install
```
This installs packages like Hardhat, OpenZeppelin contracts, and ethers.

**2. Start your Local Blockchain**
If you are using Ganache Desktop, simply open it and create a new Quickspace on **Port 7545**. 
Alternatively, you can run a local Hardhat node in the background:
```bash
npx hardhat node
```

**3. Deploy the Smart Contracts**
Deploy both the internal ownership title contract and the marketplace. Make sure your local blockchain is running first!
```bash
# If using Ganache (default network setup in hardhat.config.js):
npx hardhat run scripts/deploy.js --network development

# If using the local hardhat node:
npx hardhat run scripts/deploy.js --network localhost
```

**Important:** 
After deploying, the terminal will output the **Contract Addresses**. You *must* copy these addresses and paste them into your **Backend `.env`** file.