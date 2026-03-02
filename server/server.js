const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(cors());
app.use(express.json());

// Base de datos simulada
let users = [];
let projects = [];
let tasks = [];

// CRUD Usuarios
app.get("/api/users", (req, res) => {
  res.json(users);
});

app.post("/api/users", (req, res) => {
  const newUser = { id: Date.now(), ...req.body };
  users.push(newUser);
  res.json(newUser);
});

// CRUD Proyectos
app.get("/api/projects", (req, res) => {
  res.json(projects);
});

app.post("/api/projects", (req, res) => {
  const newProject = { id: Date.now(), ...req.body };
  projects.push(newProject);
  res.json(newProject);
});

app.delete("/api/projects/:id", (req, res) => {
  projects = projects.filter(p => p.id != req.params.id);
  res.json({ message: "Proyecto eliminado" });
});

// CRUD Tareas
app.get("/api/tasks/:projectId", (req, res) => {
  const projectTasks = tasks.filter(
    task => task.projectId == req.params.projectId
  );
  res.json(projectTasks);
});

app.post("/api/tasks", (req, res) => {
  const newTask = {
    id: Date.now(),
    status: "Pendiente",
    projectId: req.body.projectId,
    title: req.body.title
  };
  tasks.push(newTask);
  res.json(newTask);
});

app.put("/api/tasks/:id", (req, res) => {
  tasks = tasks.map(task =>
    task.id == req.params.id ? { ...task, ...req.body } : task
  );
  res.json({ message: "Tarea actualizada" });
});

app.delete("/api/tasks/:id", (req, res) => {
  tasks = tasks.filter(t => t.id != req.params.id);
  res.json({ message: "Tarea eliminada" });
});

// Socket.io (Chat en tiempo real)
io.on("connection", (socket) => {
  console.log("Usuario conectado");

  socket.on("sendMessage", (message) => {
    io.emit("receiveMessage", message);
  });

  socket.on("disconnect", () => {
    console.log("Usuario desconectado");
  });
});

const PORT = 5002;

server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});