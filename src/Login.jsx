import './Login.css'
import { auth, provider} from './firebase'
import { useState } from 'react'
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth'


function Login({ cambiaPagina }) {

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [errore, setErrore] = useState('')

    const eseguiLogin = () => {
        setErrore('');
        if (!email.trim() || !password.trim()) {
            setErrore("Inserisci email e password.");
            return;
        }

        signInWithEmailAndPassword(auth, email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                console.log("Utente loggato", user);
                cambiaPagina('home');
            })
            .catch((error) => {
                const errorCode = error.code;
                console.log(errorCode, error.message);
                if (errorCode === 'auth/invalid-credential' || errorCode === 'auth/user-not-found' || errorCode === 'auth/wrong-password') {
                    setErrore("Email o password errate.");
                } else if (errorCode === 'auth/invalid-email') {
                    setErrore("L'indirizzo email non è valido.");
                } else {
                    setErrore("Impossibile accedere: " + error.message);
                }
            })

    }

    const eseguiGoogle = () => {
        setErrore('');
        signInWithPopup(auth, provider)
        .then((risultato_google) =>{
            const utente = {
                uid: risultato_google.user.uid,
                email: risultato_google.user.email,
                nome: risultato_google.user.displayName,
                foto: risultato_google.user.photoURL,
            }
            console.log("Utente loggato con Google", utente);
            cambiaPagina('home');
        })
        .catch((error) =>{
            const errorCode = error.code;
            console.log(errorCode, error.message);
            setErrore("Errore con Google: " + error.message);
        })
    }

    return (

        <div className="container_login">
            <h2>Accedi al tuo account</h2>
            
            {errore && <p style={{ color: '#d32f2f', margin: '0 0 15px 0', fontSize: '14px', textAlign: 'center', fontWeight: 'bold' }}>{errore}</p>}
            
            <input placeholder="Username" type="email" value={email} onChange={(e) => setEmail(e.target.value)}></input>
            <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}></input>
            
            <button className='login' onClick={eseguiLogin} >Login</button>
            <button className='registrazione' onClick={() => cambiaPagina('registrazione')}>Registrati</button>
            <button className='google' onClick={eseguiGoogle}>Login con Google</button>
        </div>
        



    )
}

export default Login;
