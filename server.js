const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connexion MongoDB simplifiée
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/todolist')
.then(() => console.log('✅ MongoDB connecté avec succès'))
.catch((err) => {
    console.error('❌ Erreur de connexion MongoDB:', err.message);
});

// Modèle Task
const taskSchema = new mongoose.Schema({
    title: { type: String, required: true },
    completed: { type: Boolean, default: false },
}, {
    timestamps: true
});

const Task = mongoose.model('Task', taskSchema);

// ✅ ROUTE HEALTH CORRECTEMENT DÉFINIE
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Backend fonctionne',
        mongoConnected: mongoose.connection.readyState === 1,
        timestamp: new Date().toISOString()
    });
});

// ✅ ROUTE TASKS CORRECTEMENT DÉFINIE
app.get('/api/tasks', async (req, res) => {
    try {
        console.log('📥 Requête reçue pour /api/tasks');
        
        // Mode démo si MongoDB pas connecté
        if (mongoose.connection.readyState !== 1) {
            const demoTasks = [
                { _id: '1', title: 'Apprendre React', completed: false },
                { _id: '2', title: 'Créer une API Express', completed: true },
                { _id: '3', title: 'Configurer MongoDB', completed: false }
            ];
            console.log('📋 Mode démo activé');
            return res.json(demoTasks);
        }
        
        const tasks = await Task.find();
        console.log(`✅ ${tasks.length} tâches récupérées`);
        res.json(tasks);
        
    } catch (error) {
        console.error('❌ Erreur:', error);
        res.status(500).json({ 
            message: 'Erreur lors de la récupération des tâches'
        });
    }
});

// ✅ ROUTE POST POUR AJOUTER UNE TÂCHE
app.post('/api/tasks', async (req, res) => {
    try {
        const { title } = req.body;
        
        if (!title || title.trim() === '') {
            return res.status(400).json({ 
                message: 'Le titre de la tâche est requis' 
            });
        }
        
        // Mode démo si MongoDB pas connecté
        if (mongoose.connection.readyState !== 1) {
            const newTask = {
                _id: Date.now().toString(),
                title: title.trim(),
                completed: false,
                createdAt: new Date()
            };
            console.log('✅ Tâche ajoutée (mode démo):', newTask.title);
            return res.status(201).json(newTask);
        }
        
        const newTask = new Task({ title: title.trim() });
        const savedTask = await newTask.save();
        
        console.log('✅ Tâche ajoutée:', savedTask.title);
        res.status(201).json(savedTask);
        
    } catch (error) {
        console.error('❌ Erreur ajout tâche:', error);
        res.status(500).json({ 
            message: 'Erreur lors de l\'ajout de la tâche'
        });
    }
});

// ✅ DÉMARRAGE DU SERVEUR
app.listen(port, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${port}`);
    console.log('📍 Testez: http://localhost:5000/api/health');
    console.log('📍 Testez: http://localhost:5000/api/tasks');
});