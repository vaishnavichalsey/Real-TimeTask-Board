import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { getTasks, createTask } from '../api';
import Column from './Column';

function Board() {
  const [tasks, setTasks] = useState([]);
  const [searchFilter, setSearchFilter] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await getTasks();
        setTasks(res.data);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem('token');
          window.location.reload();
        }
        setError('Failed to fetch tasks');
      }
    };

    fetchTasks();

    const socket = io('http://localhost:5000');

    socket.on('task_created', (newTask) => {
      setTasks((prevTasks) => [newTask, ...prevTasks]);
    });

    socket.on('task_updated', (updatedTask) => {
      setTasks((prevTasks) => 
        prevTasks.map(task => task._id === updatedTask._id ? updatedTask : task)
      );
    });

    socket.on('task_deleted', (deletedId) => {
      setTasks((prevTasks) => prevTasks.filter(task => task._id !== deletedId));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      await createTask({ title: newTaskTitle, description: '' });
      setNewTaskTitle('');
    } catch (err) {
      console.error('Failed to create task', err);
    }
  };

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <div className="board-container">
      <div className="board-controls">
        <form onSubmit={handleCreateTask} className="create-task-form">
          <input 
            type="text" 
            placeholder="New task title..." 
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
          />
          <button type="submit" className="primary-btn">Add Task</button>
        </form>
        <div className="search-bar">
          <input 
            type="text" 
            placeholder="Search tasks..." 
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
          />
        </div>
      </div>
      
      {error && <div className="error-message">{error}</div>}

      <div className="kanban-board">
        <Column 
          title="To Do" 
          status="todo" 
          tasks={filteredTasks.filter(t => t.status === 'todo')} 
        />
        <Column 
          title="In Progress" 
          status="in-progress" 
          tasks={filteredTasks.filter(t => t.status === 'in-progress')} 
        />
        <Column 
          title="Done" 
          status="done" 
          tasks={filteredTasks.filter(t => t.status === 'done')} 
        />
      </div>
    </div>
  );
}

export default Board;
