# Land Registry System

A robust, decentralized application (dApp) built to secure land registration, prevent real estate fraud, and maintain transparent property records utilizing Ethereum blockchain technology.

## How It Works (The Approach)

The Land Registry System bridges the gap between traditional government processes and decentralized security. It ensures that land ownership cannot be forged, manipulated, or destroyed by moving records onto an immutable ledger.

### **1. User Registration & KYC**
Users (citizens) connect their MetaMask wallet and register on the platform. The government Land Inspector (LDR) reviews their identity and approves their KYC (Know Your Customer) status. A user must be verified before they can register or buy any land.

### **2. Property Registration Workflow**
- A verified user fills out details about a property they own (Survey Number, Area, District) and uploads their legal documents (Mother Deed, Encumbrance Certificate).
- **Backend & IPFS:** The backend intercepts these documents and securely uploads them to **IPFS** via Pinata. IPFS generates a unique cryptographic hash (CID) for the documents. This ensures the files are stored securely without bloating the blockchain.
- **Blockchain Minting:** The smart contract takes the property details and the IPFS hashes, and mints a unique **Title NFT (ERC-721)** representing that specific piece of land. 

### **3. Land Inspector Verification**
Even though the property is on the blockchain, it is marked as "Pending". The Land Inspector accesses their dedicated portal, reviews the physical documents matching the IPFS hashes, and officially verifies the property on-chain. Once verified, the property is legally recognized.

### **4. Decentralized Marketplace**
Verified property owners can list their land for sale. Buyers can browse verified properties and purchase them directly through smart contracts. Upon purchase, the smart contract automatically transfers the NFT (ownership) to the new buyer and records the transaction history permanently.

---

## Project Structure

This project is divided into three main components:

1. **[Backend](./Backend/README.md):** The Node.js/Express server that handles off-chain logic, MongoDB data caching, and Pinata IPFS file uploads.
2. **[Frontend](./Frontend/README.md):** The React/Vite UI where users and Land Inspectors interact with the system.
3. **[Blockchain](./blockchain/README.md):** The Hardhat environment containing the Solidity smart contracts and local blockchain deployment scripts.

## Quick Start
To run this project from scratch, please follow the setup instructions inside each folder in this exact order:
1. Setup the **Blockchain** environment (Start the local network and deploy contracts).
2. Setup the **Backend** environment (Configure MongoDB, Pinata IPFS, and start the API server).
3. Setup the **Frontend** environment (Connect MetaMask and run the React app).

Please navigate to the `README.md` file inside each respective folder for exact installation and run commands.
