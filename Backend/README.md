# Node/Express Backend

The centralized backend handles KYC limits, property records logic, user mapping, and IPFS uploads via Pinata.

## Prerequisites
- Node.js (v18+)
- MongoDB installed locally or a MongoDB Atlas connection link.

## Setup & Installation

**1. Install dependencies**
Open your terminal in this folder and run:
```bash
npm install
```
This automatically installs everything listed in `package.json`, which includes: `express`, `mongoose`, `ethers`, `nodemailer`, `cookie-parser`, `multer`, `cors`, `form-data`, `node-fetch`, `bcryptjs`, and `jsonwebtoken`. Note: We use Pinata's cloud REST API directly using `node-fetch`, so you do not need to install the `@pinata/sdk`.

**2. Configure Environment Variables**
Create a new file named `.env` inside this `Backend` folder.
Copy and paste the variables below, checking to make sure you fill in valid keys:

```env
# Database configuration
MONGO_URI=mongodb://localhost:27017/landregistry

# Security Token (can be any random long text string)
JWT_SECRET=your_secure_random_jwt_secret_hash_here

# The local port for your backend server
PORT=5000

# Blockchain Config
# Copy the addresses generated when you ran the deployment scripts in the blockchain folder!
PROPERTYTITLE_ADDRESS=0xYourDeployedNftContractAddressHere
MARKETPLACE_ADDRESS=0xYourDeployedMarketplaceContractAddressHere

# Which RPC network represents the blockchain (7545 for Ganache GUI, 8545 for Hardhat Node)
GANACHE_URL=http://127.0.0.1:7545
RPC_URL=http://127.0.0.1:7545

# Admin/Operator Private key that executes backend-side smart contract logic
PRIVATE_KEY=0xYourAdminAccountPrivateKeyFromGanacheOrHardhat

# Automated System Emails (Used for Registration and KYC verification alerts)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# IPFS Pinata Setup (Used to store the PDF documents safely)
# See "https://app.pinata.cloud" -> API Keys -> Create Admin Key
PINATA_API_KEY=your_pinata_api_key_here
PINATA_SECRET_API_KEY=your_pinata_secret_api_key_here
```

**3. Database Seeding (Optional)**
If you want to create an initial Land Department Inspector (LDR/Admin) account, run the seed file:
```bash
node seed.js
```

**4. Run the Server**
Start the backend using `nodemon` which is already installed locally for automatic reloads on changes:
```bash
nodemon .\server.js
```
The server will start successfully on **PORT 5000**.
Or use `npm start` for production runs.
