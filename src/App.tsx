import './App.css'
// Finished todo app. To show it again, uncomment the import and render <TodoApp />.
// import TodoApp from './Todo'
// Finished autocomplete. To show it again, uncomment the import and render <AutoComplete />.
// import AutoComplete from './AutoComplete'
// Paginated table. To show it, uncomment the import and render <UsersTable />.
// import UsersTable from './UsersTable'
//import InfiniteUsers from './testing2'
//import { ItemListManager } from './ItemListManager';

import Slides from './slideShow'

function App() {
  return (
    <>
      {/* <TodoApp/> */}
      {/* <AutoComplete/> */}
      {/* <UsersTable /> */}
     {/* <InfiniteUsers />  */}
      {/* <ItemListManager /> */}
      <Slides slides={[
        { title: "Slide 1", text: "This is the first slide." },
        { title: "Slide 2", text: "This is the second slide." },
        { title: "Slide 3", text: "This is the third slide." },
      ]} />
    </>
  )
}

export default App
