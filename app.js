const express = require('express');
const mysql = require('mysql2');
const app = express();

app.use(express.urlencoded({ extended: false }));

// Set up view engine
app.set('view engine', 'ejs');
// enable static files
app.use(express.static('public'));

// Create MySQL connection
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'RP738964$',
    database: 'c237_studentlistapp'
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');

    const createStudentsTable = `CREATE TABLE IF NOT EXISTS student2 (
        studentId INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        dob DATE NOT NULL,
        contact VARCHAR(30) NOT NULL,
        image VARCHAR(500),
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

    connection.query(createStudentsTable, (createError) => {
        if (createError) {
            console.error('Error creating student table:', createError.message);
        }
    });
});

// Display all students
app.get('/', (req, res) => {
    connection.query('SELECT * FROM student2', (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving students');
        }
        res.render('index', { students: results });
    });
});

// Show add student form
app.get('/addStudent', (req, res) => {
    res.render('addStudent');
});

// Handle add student form submission
app.post('/addStudent', (req, res) => {
    const { name, dob, contact, image } = req.body;
    const sql = 'INSERT INTO student2 (name, dob, contact, image) VALUES (?, ?, ?, ?)';
    connection.query(sql, [name, dob, contact, image], (error) => {
        if (error) {
            console.error('Error adding student:', error.message);
            return res.send('Error adding student');
        }
        res.redirect('/');
    });
});

// Display one student by ID
app.get('/student/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'SELECT * FROM student2 WHERE studentId = ?';
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error retrieving student by ID');
        }
        if (results.length > 0) {
            res.render('student', { student: results[0] });
        } else {
            res.send('Student not found');
        }
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
