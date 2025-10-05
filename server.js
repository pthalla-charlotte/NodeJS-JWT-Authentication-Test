const express = require('express')
const app = express()

const jwt = require('jsonwebtoken');
const { expressjwt: exjwt } = require('express-jwt');
const bodyParser = require('body-parser');
const path = require('path');

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    res.setHeader('Access-Control-Allow-Headers', 'Content-type,Authorization');
    next();
});

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = 3000;
const secretKey = 'My Super secret key';
const jwtMW = exjwt({
    secret: secretKey,
    algorithms: ['HS256']
});

let users = [
    {
        id: 1,
        username: 'Puneeth',
        password: '123'
    },
    {
        id: 2,
        username: 'Thalla',
        password: '456'
    }
];

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// JWT expires in 3 minutes (instruction)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        let token = jwt.sign({ id: user.id, username: user.username }, secretKey, { expiresIn: '3m' }); // 3-minute expiry
        res.json({
            success: true,
            err: null,
            token
        });
    } else {
        res.status(401).json({
            success: false,
            token: null,
            err: 'Username or password is incorrect'
        });
    }
});

app.get('/api/dashboard', jwtMW, (req, res) => {
    res.json({
        success: true,
        myContent: 'Secret content that only logged in people can see.'
    });
});

// New protected "settings" route (instruction)
app.get('/api/settings', jwtMW, (req, res) => {
    res.json({
        success: true,
        myContent: 'Welcome to the settings page — visible only to logged in users.'
    });
});

app.get('/api/prices', jwtMW, (req, res) => {
    res.json({
        diditworked: true,
        myContent: 'This is the Price of the Shirt $24.99.'
    });
});

//  Handles expired or invalid JWT (instruction)
app.use(function (err, req, res, next) {
    if (err.name === 'UnauthorizedError') {
        res.status(401).json({
            success: false,
            officialError: err,
            err: 'Unauthorized or token expired'
        });
    } else {
        next(err);
    }
});

// Fix refresh issue on /dashboard or /settings (instruction)
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Serving on port ${PORT}`);
});
