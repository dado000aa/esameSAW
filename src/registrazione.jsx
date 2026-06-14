import "./registrazione.css"
import { useState } from 'react'
import { createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth'
import { auth, provider } from './firebase'

function Registrazione({ cambiaPagina }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errore, setErrore] = useState('')

    const eseguiRegistrazione = () => {
        setErrore('');
        if (!email.trim() || !password.trim()) {
            setErrore("Inserisci email e password.");
            return;
        }
        if (password.length < 6) {
            setErrore("La password deve contenere almeno 6 caratteri.");
            return;
        }

        createUserWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                console.log("Utente registrato", user);
                cambiaPagina('home');
            })
            .catch((error) => {
                const errorCode = error.code;
                console.log(errorCode, error.message);
                if (errorCode === 'auth/email-already-in-use') {
                    setErrore("Questa email è già in uso da un altro account.");
                } else if (errorCode === 'auth/invalid-email') {
                    setErrore("L'indirizzo email non è valido.");
                } else if (errorCode === 'auth/weak-password') {
                    setErrore("La password deve essere di almeno 6 caratteri.");
                } else if (errorCode === 'auth/operation-not-allowed') {
                    setErrore("La registrazione con email/password non è abilitata su Firebase. Attivala nella console Firebase!");
                } else {
                    setErrore("Si è verificato un errore durante la registrazione: " + error.message);
                }
            })
    };

    const eseguiGoogle = () => {
        setErrore('');
        signInWithPopup(auth, provider)
            .then((risultato_google) => {
                console.log("Utente registrato/loggato con Google");
                cambiaPagina('home');
            })
            .catch((error) => {
                const errorCode = error.code;
                console.log(errorCode, error.message);
                setErrore("Errore con Google: " + error.message);
            })
    };

    return (

        <div className="container_registrazione">
            <h2>Crea un nuovo account</h2>

            {errore && <p style={{ color: '#d32f2f', margin: '0 0 15px 0', fontSize: '14px', textAlign: 'center', fontWeight: 'bold' }}>{errore}</p>}

            <input placeholder="Username" type="email" value={email} onChange={(e) => setEmail(e.target.value)}></input>
            <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}></input>

            <button className='login' onClick={eseguiRegistrazione} >Registrati</button>
            <button className='registrazione' onClick={() => cambiaPagina('login')}>Torna al Login</button>
            <button className='google' onClick={eseguiGoogle}>Registrati con Google</button>
        </div>

    )
}

export default Registrazione;