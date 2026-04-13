import { useState } from 'react';
import { updateTask, deleteTask } from '../api';

function TaskCard({ task }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [error, setError] = useState(null);

  const handleStatusChange = async (newStatus) => {
    try {
      await updateTask(task._id, { 
        status: newStatus,
        updatedAt: task.updatedAt
      });
      setError(null);
    } catch (err) {
      if (err.response?.status === 409) {
        setError('Data is outdated. The task was recently modified.');
      } else {
        console.error('Failed to update status', err);
      }
    }
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) return;
    try {
      await updateTask(task._id, { 
        title: editTitle,
        updatedAt: task.updatedAt
      });
      setIsEditing(false);
      setError(null);
    } catch (err) {
      if (err.response?.status === 409) {
        setError('Conflict: Someone else modified this task');
      } else {
        console.error('Failed to update task', err);
      }
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask(task._id);
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  return (
    <div className="task-card">
      {error && <div className="card-error">{error}</div>}
      
      {isEditing ? (
        <div className="task-edit">
          <input 
            type="text" 
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            autoFocus
          />
          <div className="edit-actions">
            <button onClick={handleSaveEdit} className="small-btn save">Save</button>
            <button onClick={() => setIsEditing(false)} className="small-btn cancel">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="task-content">
          <h4>{task.title}</h4>
          {task.description && <p>{task.description}</p>}
        </div>
      )}

      <div className="task-actions">
        {!isEditing && <button onClick={() => setIsEditing(true)} className="small-btn">Edit</button>}
        <button onClick={handleDelete} className="small-btn delete">Delete</button>
      </div>

      <div className="task-moves">
        {task.status !== 'todo' && (
          <button onClick={() => handleStatusChange('todo')} className="move-btn">← To Do</button>
        )}
        {task.status !== 'in-progress' && (
          <button onClick={() => handleStatusChange('in-progress')} className="move-btn">
            {task.status === 'todo' ? 'In Progress →' : '← In Progress'}
          </button>
        )}
        {task.status !== 'done' && (
          <button onClick={() => handleStatusChange('done')} className="move-btn">Done →</button>
        )}
      </div>
      
      <div className="task-meta">
        Updated: {new Date(task.updatedAt).toLocaleTimeString()}
      </div>
    </div>
  );
}

export default TaskCard;
