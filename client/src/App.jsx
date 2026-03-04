import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    async function fetchCount() {
      try {
        const response = await fetch("/api/count");
        if (response.ok) {
          setCount(await response.json());
        }
      } catch (error) {
        console.log(error);
      }
    }
      fetchCount();
    }, []);

  return (
      <div>
      <h1>Vite + React</h1>
        <p>
          Compteur: {count !== null ? count : "Chargement..."}
        </p>
      </div>
  )
}

export default App
