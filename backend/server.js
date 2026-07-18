const express = require('express');
const http = require('http');
const { Server } = require('soc ket.io');
const axios = require('axios');
const cors = require('cors');
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

const upload = multer({ dest: 'uploads/' });

// --- FEATURE 1: Historical CSV Upload ---
app.post('/api/analyze-csv', upload.single('file'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const results = [];
    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
            fs.unlinkSync(req.file.path); // Delete file after parsing
            
            // Send rows to AI service for batch processing
            const analyzedData = [];
            for (let row of results) {
                // Parse CSV strings to numbers
                const payload = {
                    user: row.user,
                    amount: parseFloat(row.amount),
                    location: { lat: parseFloat(row.lat), lon: parseFloat(row.lon) },
                    txn_type: row.txn_type
                };
                
                try {
                    const aiRes = await axios.post('http://localhost:5001/predict', payload);
                    analyzedData.push({ ...payload, ...aiRes.data });
                } catch (e) {
                    console.error("AI Error for CSV row:", e.message);
                }
            }
            
            // Push historical data to frontend
            io.emit('historical-data', analyzedData);
            res.json({ message: 'CSV analyzed successfully', count: analyzedData.length });
        });
});


// --- FEATURE 2: Live Simulation (Unchanged) ---
setInterval(async () => {
    const users = ["Aarav Sharma", "Vikram Reddy", "Unknown User"];
    const types = ["online", "atm", "upi"];
    const user = users[Math.floor(Math.random() * users.length)];
    const type = types[Math.floor(Math.random() * types.length)];
    
    const isAnomaly = Math.random() > 0.7; 
    const location = isAnomaly 
        ? { lat: 34.0522 + (Math.random()-0.5), lon: -118.2437 + (Math.random()-0.5) } 
        : { lat: 19.0760 + (Math.random()-0.5)*0.1, lon: 72.8777 + (Math.random()-0.5)*0.1 };

    const payload = {
        txnId: "TXN" + Math.floor(Math.random() * 900000),
        user: user,
        amount: Math.floor(Math.random() * 50000 + 100),
        location: location,
        txn_type: type
    };

    try {
        const aiRes = await axios.post('http://localhost:5001/predict', payload);
        io.emit('new-txn', { ...payload, ...aiRes.data });
    } catch (e) {
        console.error("AI Service Error:", e.message);
    }
}, 3000);

server.listen(5000, () => console.log('🚀 Backend Shield running on port 5000'));