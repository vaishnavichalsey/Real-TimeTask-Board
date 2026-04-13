import TaskCard from './TaskCard';

function Column({ title, status, tasks }) {
  return (
    <div className="kanban-column">
      <div className="column-header">
        <h3>{title}</h3>
        <span className="task-count">{tasks.length}</span>
      </div>
      <div className="column-body">
        {tasks.map(task => (
          <TaskCard key={task._id} task={task} />
        ))}
      </div>
    </div>
  );
}

export default Column;
