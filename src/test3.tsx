import { useState } from 'react';

type Todo = {
  id: number,
  title: string,
  completed: boolean
}
type Filter = 'all' | 'completed' | 'uncompleted';
const FILTERS: Filter[] = ['all', 'uncompleted', 'completed'];

function TodoApp() {
  const [input , setInput] = useState<string>('');
  const [filter, setFilter] = useState<Filter>('all');

  const [todos, setTodos] = useState<Todo[]>([
    { id: 1, title: 'Learn React', completed: true },
    { id: 2, title: 'Learn TypeScript', completed: false },
    { id: 3, title: 'Build a Todo App', completed: false }
  ]);


  const Add = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if(input.trim() === '') return;
    const newTodo: Todo = {
      id: Date.now(),
      title: input,
      completed: false
    };
    setTodos([...todos, newTodo]);
    setInput('');
  }

  const handleToggle = (id: number) => {
    const updatedTodos = todos.map((todo)=>{
      if(todo.id === id){
        return {...todo, completed: !todo.completed}
      }
      return todo;
    })
    setTodos(updatedTodos);
  }

  const handleDelete = (id: number) =>{
    const updatedTodos = todos.filter((todo)=> todo.id !== id);
    setTodos(updatedTodos);
  }

  const visibleTodos = todos.filter((todo)=>{
    if(filter === 'all') return true;
    if(filter === 'completed') return todo.completed;
    if(filter === 'uncompleted') return !todo.completed;
    return true;
  }
  )

  return (
    <>
     <h1>Todo List</h1>
     <form onSubmit={Add}>
     <input type="text" value={input} onChange={(e)=> setInput(e.target.value)} />
     <button type="submit" >Add Todo</button>
     </form>

     <div style={{ margin: '12px 0' }}>
       {FILTERS.map((f) => (
         <button
           key={f}
           onClick={() => setFilter(f)}
           style={{ fontWeight: filter === f ? 'bold' : 'normal', marginRight: '6px', textTransform: 'capitalize' }}
         >
           {f}
         </button>
       ))}
     </div>

     <ul>
       {visibleTodos.map((todo) => (
        
         <li key={todo.id}>
          <span
            onClick={()=> handleToggle(todo.id)}
            style={{textDecoration: todo.completed ? 'line-through': 'none', cursor: 'pointer'}}
          >
            {todo.title}
          </span>
          <button onClick={()=> handleDelete(todo.id)} style={{marginLeft: '10px'}}>X</button>
         </li>
        
       ))}
     </ul>
    </>
  )
}

export default TodoApp
