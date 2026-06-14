import { useState, useActionState, useEffect } from 'react';
import { useFormStatus } from 'react-dom';
import './home.css';
import { auth, db, messaging, getToken } from './firebase';
import { signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, increment } from 'firebase/firestore';
import Header from './Header';
import CardRicetta from './CardRicetta';

async function cercaRicetteAction(prevState, formData) {
    const ingredienti = formData.get("ingredienti");

    if (!ingredienti) {
        return { ricette: [], error: null, success: false };
    }

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
        return { 
            ricette: [], 
            error: "Sei offline. La lista degli ingredienti del tuo frigo è stata salvata in locale e verrà sincronizzata sul cloud appena tornerà la rete, ma al momento non è possibile cercare nuove ricette online.", 
            success: false 
        };
    }

    try {
        const apiKey = '33bd4271aea54190879c916cc90f335a';
        const endpoint = `https://api.spoonacular.com/recipes/complexSearch?includeIngredients=${ingredienti}&addRecipeInformation=true&addRecipeInstructions=true&fillIngredients=true&number=8&apiKey=${apiKey}`;

        const response = await fetch(endpoint);

        if (!response.ok) {
            throw new Error("Errore nella chiamata API");
        }

        const data = await response.json();
        console.log("Risultato completo dall'API:", data);
        return { ricette: data.results, error: null, success: true };

    } catch (error) {
        console.error("Errore durante la ricerca:", error);
        return { ricette: [], error: "Si è verificato un errore nel recupero delle ricette. Riprova più tardi.", success: false };
    }
}

function BottoneCerca() {
    const { pending } = useFormStatus();

    return (
        <button type="submit" disabled={pending} className="bottone-cerca">
            {pending ? "Ricerca in corso..." : "Trova Ricette"}
        </button>
    );
}

function Home({ cambiaPagina, utente }) {
    const [menu, setMenuAperto] = useState(false);
    const [ingrediente, setIngrediente] = useState('');
    const [listaIngredienti, setListaIngredienti] = useState([]);
    const [preferiti, setPreferiti] = useState([]);

    useEffect(() => {
        if (!utente) {
            setListaIngredienti([]);
            setPreferiti([]);
            return;
        }

        const caricaDatiUtente = async () => {
            try {
                const docRef = doc(db, "utenti", utente.uid);
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    setListaIngredienti(docSnap.data().frigo || []);
                    setPreferiti(docSnap.data().preferiti || []);
                } else {
                    setListaIngredienti([]);
                    setPreferiti([]);
                }
            } catch (error) {
                console.error("Errore durante il caricamento dei dati utente:", error);
            }
        };

        caricaDatiUtente();
    }, [utente]);


    const [state, formAction] = useActionState(cercaRicetteAction, {
        ricette: [],
        error: null,
        success: false
    });

    const aggiungiIngrediente = async () => {
        const nomeIngrediente = ingrediente.trim();
        if (!nomeIngrediente) return;

        if (listaIngredienti.some(item => item.toLowerCase() === nomeIngrediente.toLowerCase())) {
            alert("Questo ingrediente è già nel tuo frigo!");
            return;
        }

        const user = utente;
        if (user) {
            try {
                const docRef = doc(db, "utenti", user.uid);

                await setDoc(docRef, {
                    frigo: arrayUnion(nomeIngrediente)
                }, { merge: true });

                setListaIngredienti([...listaIngredienti, nomeIngrediente]);
                setIngrediente('');
            } catch (error) {
                console.error("Errore durante il salvataggio cloud:", error);
            }
        }
    };

    // Rimuove un ingrediente dalla lista in base al suo indice
    const rimuoviIngrediente = async (indiceDaCancellare) => {
        const ingredienteDaRimuovere = listaIngredienti[indiceDaCancellare];
        const user = utente;

        if (user && ingredienteDaRimuovere) {
            try {
                const docRef = doc(db, "utenti", user.uid);
                
                await updateDoc(docRef, {
                    frigo: arrayRemove(ingredienteDaRimuovere)
                });
            } catch (error) {
                console.error("Errore durante la rimozione:", error);  
            }
        }

        const nuovaLista = listaIngredienti.filter((_, index) => index !== indiceDaCancellare);
        setListaIngredienti(nuovaLista);
    };

    const gestisciLike = async (ricetta) => {
        const user = utente;
        if (!user) return;

        const ricettaId = ricetta.id;
        const idStringa = String(ricettaId);

        const userDocRef = doc(db, "utenti", user.uid);
        const votoDocRef = doc(db, "ricette_voti", idStringa);
        const giaVotato = preferiti.includes(ricettaId);

        try {
            if (giaVotato) {
                const NuoviPreferiti = preferiti.filter(id => id !== ricettaId);
                await updateDoc(userDocRef, {
                    preferiti: arrayRemove(ricettaId)
                });
                setPreferiti(NuoviPreferiti);
                await setDoc(votoDocRef, {
                    voti: increment(-1)
                }, { merge: true });

            } else {
                const NuoviPreferiti = [...preferiti, ricettaId];
                await setDoc(userDocRef, {
                    preferiti: arrayUnion(ricettaId)
                }, { merge: true });
                setPreferiti(NuoviPreferiti);
                await setDoc(votoDocRef, {
                    title: ricetta.title,
                    image: ricetta.image,
                    istruzioni: ricetta.analyzedInstructions || [],
                    voti: increment(1)
                }, { merge: true });
            }
        } catch (error) {
            console.error("Errore durante il salvataggio del mi piace:", error);
        }
    }

    const eseguiLogout = async () => {
        try {
            await signOut(auth);
            cambiaPagina('login');
        } catch (error) {
            console.error("Errore durante il logout:", error);
        }
    };

    const attivaNotifiche = async () => {
        try {
            const permesso = await Notification.requestPermission();
            
            if (permesso === "granted") {
                const tokenFCM = await getToken(messaging, {
                    vapidKey: "BAshajj8WJE0dTPXBxSprXVjUshxFiYv66cb1TmBwiXkOPbOaytd1Jx7TW5-CYZzSwH7vNSHW3bDvCzEYC6g48Q"
                });
                
                console.log("Token FCM generato con successo:", tokenFCM);
                alert("Notifiche attivate! Riceverai avvisi dal tuo Frigo.");

                const userDocRef = doc(db, "utenti", utente.uid);
                await setDoc(userDocRef, {
                    tokenFCM: tokenFCM
                }, { merge: true });
                
            } else {
                console.log("Permesso negato dall'utente.");
                alert("Hai negato il permesso per le notifiche.");
            }
        } catch (error) {
            console.error("Errore durante l'ottenimento del token FCM:", error);
        }
    };

    return (
        <>
            <Header>
                <button onClick={eseguiLogout}>Logout</button>
                <button className="bottone-avatar" onClick={() => setMenuAperto(true)}>

                    {utente?.photoURL ? (
                        <img src={utente.photoURL} className='profilo_img' alt="Foto Profilo" />
                    ) : (
                        <div className='profilo'>
                            {utente?.displayName ? (
                                <span>{utente.displayName.charAt(0).toUpperCase()}</span>
                            ) : (
                                <span>{utente?.email?.charAt(0).toUpperCase() || "👤"}</span>
                            )}
                        </div>
                    )}

                </button>
            </Header>

            {menu && (
                <div className='menu_laterale'>
                    <h2>Il Frigo</h2>
                    <button onClick={() => cambiaPagina('classifica')}>Classifica Ricette</button>
                    <button onClick={()=> cambiaPagina('preferiti')}>I Miei Preferiti</button>
                    <button onClick={attivaNotifiche}>Attiva Notifiche</button>
                    <button onClick={() => setMenuAperto(false)} className="chiudi-menu">Chiudi</button>
                </div>
            )}

            <div className="home_container">
                <h1>Cosa c'è nel tuo frigo oggi?</h1>
                <p>Aggiungi gli ingredienti e scopri ricette deliziose per non sprecare nulla.</p>
                <input type="text" placeholder="Eggs, milk, cheese..." value={ingrediente} onChange={(e) => setIngrediente(e.target.value)} />
                <button onClick={aggiungiIngrediente}>Aggiungi</button>
            </div>

            {listaIngredienti.length > 0 && (
                <>
                    <h2 className="frigo-titolo">Il tuo Frigo:</h2>
                    <div className='frigo-lista'>
                        {listaIngredienti.map((item, index) => (
                            <div key={index} className="ingrediente-chip">
                                <span className="nome-ingrediente">{item}</span>
                                
                                <button onClick={() => rimuoviIngrediente(index)} className="bottone-rimuovi">x</button>
                            </div>
                        ))}
                    </div>

                    <form action={formAction} className="bottone-cerca-container">
                        <input type="hidden" name="ingredienti" value={listaIngredienti.join(',')} />
                        <BottoneCerca />
                    </form>
                    {state?.error ? (
                        <p className="messaggio-errore">
                            {state.error}
                        </p>
                    ) : null}
                </>
            )}

            {state?.ricette?.length > 0 ? (
                <div className="ricette-sezione">
                    <h2>Ricette Trovate:</h2>
                    <div className="ricette-griglia">
                        {state.ricette.map((ricetta) => (
                            <CardRicetta
                                utente={utente}
                                key={ricetta.id}
                                ricetta={ricetta}
                                layout="grid"
                                preferiti={preferiti}
                                gestisciLike={gestisciLike}
                                missedIngredients={ricetta.missedIngredients}
                                showInstructions={true}
                            />
                        ))}
                    </div>
                </div>
            ) : null}
        </>
    )
}

export default Home;