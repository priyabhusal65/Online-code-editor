const express = require('express');
const cors = require('cors'); 
const { connectDB } = require('./config/db');
const authRoutes = require('./api/routes/authRoutes')
const userRoutes = require('./api/routes/userRoutes')
const projectRoutes = require('./api/routes/projectRoutes')
const fileRoutes = require('./api/routes/fileRoutes')
const collaborationRoutes = require('./api/routes/collaborationRoutes')
const PORT = process.env.PORT || 3000;
const app = express();

// ✅ Allow frontend (Vite) to access backend
app.use(cors({
  origin: 'http://localhost:5173', // frontend runs on 5173
  credentials: true
}));

// Middleware
app.use(express.json());

// Connect to database
connectDB();

// API Routes
app.use('/auth',authRoutes)
app.use('/users',userRoutes)
app.use('/projects', projectRoutes);
app.use('/files', fileRoutes);
app.use('/collaborations', collaborationRoutes);

app.listen(PORT , () => {
  console.log(`Server running on port ${PORT}`);
});