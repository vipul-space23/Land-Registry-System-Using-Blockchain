import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import kycRoutes from './routes/kycRoutes.js';
import propertyRoutes from './routes/propertyRoutes.js';
import verifierRoutes from './routes/verifierRoutes.js';
import requestsRoutes from './routes/requests.js';
import offerRoutes from './routes/offerRoutes.js';

// ESM doesn’t have __dirname / __filename by default
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables — must be first
dotenv.config();

// Connect to the database
connectDB();

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CORS_ORIGIN ||'http://localhost:3000', // Your Next.js frontend URL
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use('/api/verifier', verifierRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/kyc', kycRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/offers', offerRoutes);

// Serve land photos as static files
app.use('/landphotos', express.static(path.join(__dirname, 'landphotos')));

const PORT = process.env.PORT || 5000;
// comment to restart nodemon 2
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));