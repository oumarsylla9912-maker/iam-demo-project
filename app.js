require('dotenv').config();

const express = require('express');
const { auth } = require('express-openid-connect');

const app = express();
app.use(express.urlencoded({ extended: true }));
let sarah = {
  name: "Sarah Johnson",
  department: "HR",
  role: "Employee",
  status: "Active"
};

const config = {
  authRequired: false,
  auth0Logout: true,
  secret: 'LONG_RANDOM_STRING',
  baseURL: 'http://localhost:3000',
  clientID: 'DqnzuEq4nmnodDISWc3xawWRR4DJQFjf',
  issuerBaseURL:'https://dev-iwhbzwmf0pfns44l.us.auth0.com'
};
app.use(express.static('public'));
app.use(auth(config));

app.get('/', (req, res) => {
  res.send(`
<link rel="stylesheet" href="/style.css">   

<h1>My IAM Demo App</h1>
    <p>${req.oidc.isAuthenticated() ? 'You are logged in' : 'You are not logged in'}</p>
    <nav>
<a href="/login">Login</a>
<a href="/logout">Logout</a>
<a href="/profile">Profile</a>
<a href="/dashboard">Dashboard</a>
<a href="/admin">Admin Panel</a>
<a href="/users">User Management</a>
</nav>
  `);
});

app.get('/profile', (req, res) => {
  if (!req.oidc.isAuthenticated()) {
    return res.send('Not logged in');
  }

  res.send(`
<link rel="stylesheet" href="/style.css">
    <h1>User Profile</h1>
    <p><strong>Name:</strong> ${req.oidc.user.name || 'N/A'}</p>
    <p><strong>Email:</strong> ${req.oidc.user.email || 'N/A'}</p>
    <p><strong>Nickname:</strong> ${req.oidc.user.nickname || 'N/A'}</p>
    <p><strong>User ID:</strong> ${req.oidc.user.sub || 'N/A'}</p>
    <a href="/">Back Home</a>
  `);
});

app.get('/dashboard', (req, res) => {
  if (!req.oidc.isAuthenticated()) {
    return res.send('Access denied. Please log in.');
  }

  res.send(`
<link rel="stylesheet" href="/style.css">
    <h1>Dashboard</h1>
    <p>Welcome ${req.oidc.user.name}</p>
    <p>This is a protected system area.</p>
    <a href="/profile">View Profile</a><br/>
    <a href="/">Home</a>
  `);
}); 

app.get('/admin', (req, res) => {
if (!req.oidc.isAuthenticated()) {
return res.send('Access denied. Please log in.');
}

const role = "Admin";

    if (role !== "Admin") {
        return res.send("Access denied. Admins only.");
    }

    res.send(`
<link rel="stylesheet" href="/style.css">

<h1>Admin Panel</h1>

<p>Welcome ${req.oidc.user.name}</p>
<p>Role: ${role}</p>

<p>This is the admin area.</p>

<a href="/users">User Management</a><br/>
<a href="/">Home</a>
    `);
    });

app.get('/users', (req, res) => {
    if (!req.oidc.isAuthenticated()) {
        return res.send('Access denied. Please log in.');
    }

    const role = "Admin";

    if (role !== "Admin") {
        return res.send("Access denied. Admins only.");
    }

    res.send(`
<link rel="stylesheet" href="/style.css">

<h1>User Management</h1>

<p>Admin view: Manage company users and roles.</p>

<table border="1" cellpadding="10">
    <tr>
        <th>Name</th>
        <th>Department</th>
        <th>Role</th>
        <th>Status</th>
        <th>Actions</th>
    </tr>
    <tr>
        <td>Oumar Sylla</td>
        <td>IT / IAM</td>
        <td>Admin</td>
        <td>Active</td>
    </tr>
    <tr>
        <td>Sarah Johnson</td>
       <td>${sarah.department}</td>
       <td>${sarah.role}</td>
       <td>${sarah.status}</td>
       <td><a href="/users/sarah/edit">Edit</a></td>
</tr>

        <td>Mike Brown</td>
        <td>Finance</td>
        <td>Manager</td>
        <td>Active</td>
    </tr>
    <tr>
        <td>Aisha Khan</td>
        <td>Security</td>
        <td>Security Analyst</td>
        <td>Active</td>

    </tr>
</table>

<br/>
<a href="/admin">Back to Admin Panel</a><br/>
<a href="/">Home</a>
`);
});

app.get('/users/sarah/edit', (req, res) => {
if (!req.oidc.isAuthenticated()) {
  return res.status(401).send('Access denied. Please log in.');
}

res.send(`
<link rel=“stylesheet” href=”/style.css?v=2”>
<style>body { background-color: #0f172a; color: white; font-family: Arial; padding: 40px; }</style>
<h1>Edit User</h1>
<style>
form {
  max-width: 450px;
  background: #1e293b;
  padding: 25px;
  border-radius: 12px;
}
form label {
  display: block;
  margin-top: 15px;
  margin-bottom: 5px;
}
input, select {
  padding: 10px;
  margin: 8px 12px 18px 0;
  border-radius: 6px;
  border: 1px solid #475569;
}
button {
  background: #2563eb;
  color: white;
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
}
</style>
<p>Name: Sarah Johnson</p>
<form method="POST" action="/users/sarah/edit">
<label>Department:</label>
<input type="text" name="department" value="${sarah.department}">
<label>Role:</label>

<select name="role">
  <option ${sarah.role === "Employee" ? "selected" : ""}>Employee</option>
  <option ${sarah.role === "Manager" ? "selected" : ""}>Manager</option>
  <option ${sarah.role === "Admin" ? "selected" : ""}>Admin</option>
</select>

<select name="status">
  <option ${sarah.status === "Active" ? "selected" : ""}>Active</option>
  <option ${sarah.status === "Disabled" ? "selected" : ""}>Disabled</option>
</select>
<br><br>


<button>Save Changes</button>
</form>
 `); 
});
app.post('/users/sarah/edit', (req, res) => {
if (!req.oidc.isAuthenticated()) {
   return res.status(401).send('Access denied. Please log in.');
}
const { department, role, status } = req.body;

sarah.department = department;
sarah.role = role;
sarah.status = status;
  
console.log(department, role, status);
res.send('User information received successfully!');
});
app.listen(3000, () => {
    console.log('App running on http://localhost:3000');
});