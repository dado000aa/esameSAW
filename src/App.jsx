import './App.css'
import Login from './Login'
import Registrazione from './registrazione'
import Home from './home'
import Classifica from './classifica'
import Preferiti from './preferiti'
import { useState, useEffect } from 'react';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';

function App() {
  // Stato per la pagina corrente, l'utente autenticato e per il caricamento iniziale di Firebase Auth
  const [pagina, setPagina] = useState('login');
  const [utente, setUtente] = useState(null);
  const [caricamento, setCaricamento] = useState(true);

  // Monitora lo stato dell'autenticazione all'avvio dell'app/ricaricamento
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUtente(user);
        setPagina('home'); // Se l'utente è loggato, vai in Home
      } else {
        setUtente(null);
        setPagina('login'); // Altrimenti  sul Login
      }
      setCaricamento(false); // Caricamento completato
    });

    return () => unsubscribe();
  }, []);

  if (caricamento) {
    return (
      <div className="pagine-form">
        <div style={{ fontSize: '20px', color: '#e64a19', fontWeight: 'bold' }}>
          Caricamento sessione...
        </div>
      </div>
    );
  }

  if (pagina === 'home') {
    return (
      <div className='general_home'>
        <Home cambiaPagina={setPagina} utente={utente} />
      </div>
    )
  }

  if (pagina === 'classifica') {
    return (
      <Classifica cambiaPagina={setPagina} utente={utente} />
    )
  }

  if (pagina === 'preferiti') {
    return (
      <Preferiti cambiaPagina={setPagina} utente={utente} />
    )
  }

  return (
    <div className="pagine-form">
      {pagina === 'login' ? (
        <Login cambiaPagina={setPagina} /> 
      ) : (
        <Registrazione cambiaPagina={setPagina} /> 
      )}
    </div>
  );
}

export default App;