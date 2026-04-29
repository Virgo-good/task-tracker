import { useEffect, useState } from 'react'

const API_URL = 'http://127.0.0.1:8000'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [filter, setFilter] = useState('all')

  async function loadTasks() {
    const response = await fetch(`${API_URL}/tasks`)
    const data = await response.json()

    setTasks(data)
  }

  async function createTask(event) {
    event.preventDefault()

    const newTask = {
      title: title,
      description: description || null,
    }

    const response = await fetch(`${API_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newTask),
    })

    const createdTask = await response.json()

    setTasks([...tasks, createdTask])
    setTitle('')
    setDescription('')
  }

  async function deleteTask(taskId) {
    await fetch(`${API_URL}/tasks/${taskId}`, {
      method: 'DELETE',
    })

    setTasks(tasks.filter((task) => task.id !== taskId))
  }

  async function toggleTask(task) {
    const response = await fetch(`${API_URL}/tasks/${task.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        is_done: !task.is_done,
      }),
    })

    const updatedTask = await response.json()

    setTasks(
      tasks.map((currentTask) =>
        currentTask.id === updatedTask.id ? updatedTask : currentTask
      )
    )
  }

  useEffect(() => {
    loadTasks()
  }, [])

  let filteredTasks = tasks
  if (filter == 'active') { 
    filteredTasks = tasks.filter((task) => task.is_done === false)
  }
  if (filter === 'done') {
    filteredTasks = tasks.filter((task) => task.is_done === true)
  }

  let activeCount = tasks.filter((task) => task.is_done === false).length
  let doneCount = tasks.filter((task) => task.is_done === true).length
  let totalCount = activeCount + doneCount

  

  return (
    <div>
      <h1>Task Tracker</h1>

      <form onSubmit={createTask}>
        <input
          type="text"
          placeholder="Название задачи"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />

        <input
          type="text"
          placeholder="Описание задачи"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />

        <button type="submit">Добавить</button><br /><br />
        
      </form> 

      <button onClick = {() => setFilter('all')}>Все {totalCount}</button>
      <button onClick={() => setFilter('active')}>Активные {activeCount}</button>
      <button onClick = {() => setFilter('done')}>Неактивные {doneCount}</button>

      

      {filteredTasks.length === 0 && (
        <p>Задач в этом разделе нет</p>
      )}


      {filteredTasks.map((task) => (
        <div key={task.id}>
          <h2>{task.title}</h2>
          <p>{task.description}</p>
          <p>{task.is_done ? 'Готово' : 'Не готово'}</p>

          <button onClick={() => deleteTask(task.id)}>
            Удалить
          </button>

          <button onClick={() => toggleTask(task)}>
            {task.is_done ? "Вернуть" : "Готово"}
          </button>
        </div>
      ))}
    </div>
  )
}

export default App