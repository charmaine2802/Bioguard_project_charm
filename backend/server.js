const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");
const session = require("express-session");

const app = express();
const PORT = 5000;

// 1. MIDDLEWARE
app.use(express.json());
app.use(cors());
app.use(session({
    secret: 'farm-secure-key-123',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if ever using HTTPS
}));


app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 2. DATABASE CONNECTION
const db = new sqlite3.Database("./biogas.db", (err) => {
    if (err) console.error("DB Connection Error:", err.message);
    else console.log("Connected to Biogas Database");
});

db.run(`CREATE TABLE IF NOT EXISTS sensor_data (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    temperature REAL,
    humidity REAL,
    pressure REAL,
    gas INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// 3. AI DIAGNOSTIC ENGINE 
function analyzeData(dataHistory) {
    // Current state is the first item in the array 
    const current = dataHistory[0];
    const previous = dataHistory[dataHistory.length - 1]; // Oldest of the set
    
    let analysis = { status: "Healthy", color: "#10b981", recommendations: [] };

    // 1. INSTANT SAFETY CHECKS 
    if (current.gas > 2000) {
        analysis.status = "High Gas Levels";
        analysis.color = "#ef4444";
        analysis.recommendations.push({ action: "Check for Leaks", reason: "Methane concentration is dangerously high." });
    }

    // 2. TREND ANALYSIS 
    if (dataHistory.length >= 5) {
        // Calculate Gas Trend
        const gasDiff = current.gas - previous.gas;
        if (gasDiff < -200) {
            analysis.recommendations.push({ 
                action: "Monitor Production", 
                reason: `Gas levels dropped by ${Math.abs(gasDiff)} ppm recently. Production is slowing down.` 
            });
        } else if (gasDiff > 200) {
            analysis.recommendations.push({ 
                action: "High Production Rate", 
                reason: "Methane levels are rising steadily. Great bacterial activity!" 
            });
        }

        // Calculate Temperature Trend
        const tempDiff = current.temperature - previous.temperature;
        if (tempDiff < -2) {
            analysis.status = "Cooling Down";
            if(analysis.color !== "#ef4444") analysis.color = "#f59e0b";
            analysis.recommendations.push({ 
                action: "Check Insulation", 
                reason: "Temperature is dropping. Ensure the digester isn't exposed to cold wind." 
            });
        }
    }

    // 3. STALE DATA CHECK 
    const lastSeen = new Date(current.created_at);
    const now = new Date();
    const diffMinutes = Math.floor((now - lastSeen) / 60000);

    if (diffMinutes > 15) {
        analysis.status = "Sensor Offline";
        analysis.color = "#64748b";
        analysis.recommendations.push({ 
            action: "Check ESP32 Power", 
            reason: `Last data was received ${diffMinutes} minutes ago. System might be offline.` 
        });
    }

    if (analysis.recommendations.length === 0) {
        analysis.recommendations.push({ action: "All Stable", reason: "Current trends show a healthy biogas ecosystem." });
    }
    
    return analysis;
}

// 4. PAGE ROUTES
app.get("/", (req, res) => res.redirect("/dashboard"));

app.get("/login", (req, res) => {
    
    res.sendFile(path.join(__dirname, '..', 'frontend', 'login.html'));
});

app.get("/dashboard", (req, res) => {
    if (req.session.loggedIn) {
        res.sendFile(path.join(__dirname, '..', 'frontend', 'dashboard.html'));
    } else {
        res.redirect("/login");
    }
});

// 5. API ROUTES
app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    if (username === "admin" && password === "farm123") { 
        req.session.loggedIn = true;
        res.json({ status: "success" });
    } else {
        res.status(401).json({ status: "error", message: "Invalid credentials" });
    }
});

app.post("/api/sensors", (req, res) => {
    const { temperature, humidity, pressure, gas } = req.body;
    const query = `INSERT INTO sensor_data (temperature, humidity, pressure, gas) VALUES (?, ?, ?, ?)`;
    
    db.run(query, [temperature, humidity, pressure, gas], function(err) {
        if (err) return res.status(500).json({ status: "error" });
        res.json({ status: "success", id: this.lastID });
    });
});

app.get("/api/latest", (req, res) => {
    if (!req.session.loggedIn) return res.status(401).json({ error: "Unauthorized" });
    
    // Fetch the 5 most recent points
    db.all(`SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 5`, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        if (rows && rows.length > 0) {
            // Analyze the history of these 5 points
            const analysis = analyzeData(rows);
            
            // Send back the latest point + the analysis of the trend
            const response = {
                ...rows[0],
                analysis: analysis
            };
            res.json(response);
        } else {
            res.status(404).json({ message: "No data found" });
        }
    });
});

app.get("/api/history", (req, res) => {
    if (!req.session.loggedIn) return res.status(401).json({ error: "Unauthorized" });

    // Fetch the last 30 entries for the graph visualization
    db.all(`SELECT * FROM sensor_data ORDER BY created_at DESC LIMIT 30`, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        
        // Return the rows inverted (.reverse()) so the graph reads left-to-right (chronological)
        res.json(rows.reverse());
    });
});

// 6. START SERVER
app.listen(PORT, "0.0.0.0", () => {
    console.log(`
    Biogas Backend Ready
    Local Access: http://localhost:${PORT}
    Network Access: http://192.168.4.2:${PORT}
    `);
});