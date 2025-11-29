import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
    const [tasks, setTasks] = useState([]);
    const [newTask, setNewTask] = useState('');

    // Récupérer les tâches au chargement
    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/tasks');
            setTasks(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des tâches:', error);
        }
    };

    const handleAddTask = async () => {
        if (newTask.trim()) {
            try {
                const response = await axios.post('http://localhost:5000/api/tasks', {
                    title: newTask
                });
                setTasks([...tasks, response.data]);
                setNewTask('');
            } catch (error) {
                console.error('Erreur lors de l\'ajout de la tâche:', error);
            }
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleAddTask();
        }
    };

    return (
        <div className="App">
            <h1>📝 Ma To-Do List</h1>
            
            {/* Formulaire d'ajout */}
            <div className="add-task">
                <input
                    type="text"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Ajouter une nouvelle tâche..."
                />
                <button onClick={handleAddTask}>Ajouter</button>
            </div>

            {/* Liste des tâches */}
            <div className="tasks-list">
                {tasks.length === 0 ? (
                    <p>Aucune tâche à afficher</p>
                ) : (
                    <ul>
                        {tasks.map((task) => (
                            <li key={task._id} className={task.completed ? 'completed' : ''}>
                                <span>{task.title}</span>
                                <small>{task.completed ? '✅ Terminée' : '⏳ En cours'}</small>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

export default App;