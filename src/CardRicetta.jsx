import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, doc, setDoc } from 'firebase/firestore';

function CardRicetta({
    ricetta,
    layout = 'grid',
    posizione,           
    voti,                
    preferiti = [],      
    gestisciLike,        
    missedIngredients,   
    showInstructions = true, 
    utente
}) {
    const [espansa, setEspansa] = useState(false);

    const [commento, setCommento] = useState('');

    const inviaCommento = async (e) => {
        e.preventDefault(); 
        const NuovoCommento = commento.trim();
        if (!NuovoCommento || !utente) return;


        const DatiPerFirestore = {
            commento: NuovoCommento,
            data: serverTimestamp(),
            autore: utente.displayName || utente.email || "Utente Anonimo",
            idRicetta: ricetta.id,
            utenteId: utente.uid,
        }

        const idStringaRicetta = String(ricetta.id);


        try {
            await addDoc(collection(db, "ricette_voti", idStringaRicetta, "commenti"), DatiPerFirestore);

            setCommento('');
        } catch (error) {

            console.log("Errore durante l'aggiunta del commento:", error);
        }

    };

    const [listaCommenti, setListaCommenti] = useState([]);

    useEffect(() => {
        if (!utente) return;

        const idStringaRicetta = String(ricetta.id);
        const ricettoDocRef = doc(db, "ricette_voti", idStringaRicetta);
        const commentiQuery = query(collection(ricettoDocRef, "commenti"), orderBy("data", "asc"));

        const ascoltatoreCommenti = onSnapshot(commentiQuery, (snapshot) => {
            const commenti = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data()
            }));
            setListaCommenti(commenti);
        }, (error) => {
            console.error("Errore nel caricamento dei commenti:", error);
        });
        return () => ascoltatoreCommenti();
    }, [ricetta.id, utente]);


    const graficaCommenti = (
        <div className="commenti-sezione">
            <h4>Commenti ({listaCommenti.length})</h4>

            <div className="commenti-lista">
                {listaCommenti.map((c) => (
                    <div key={c.id} className="commento-item">
                        <div className="commento-header">
                            <div className="commento-avatar-placeholder">
                                {c.autore ? c.autore.charAt(0).toUpperCase() : "👤"}
                            </div>
                            <span className="commento-autore">{c.autore}</span>
                        </div>
                        <p className="commento-testo">{c.commento}</p>
                    </div>
                ))}
                {listaCommenti.length === 0 && (
                    <p className="nessun-commento">Nessun commento ancora. Scrivi il primo!</p>
                )}
            </div>

            {utente ? (
                <form onSubmit={inviaCommento} className="commenti-form">
                    <input
                        type="text"
                        placeholder="Aggiungi un commento..."
                        value={commento}
                        onChange={(e) => setCommento(e.target.value)}
                    />
                    <button type="submit">Invia</button>
                </form>
            ) : (
                <p className="commenti-login-alert">Accedi per lasciare un commento.</p>
            )}
        </div>
    );

    const steps = ricetta.analyzedInstructions?.[0]?.steps || ricetta.istruzioni?.[0]?.steps || [];
    const haIstruzioni = steps.length > 0;

    // Usato in Classifica.jsx
    if (layout === 'row') {
        return (
            <div className="classifica-card">
                {posizione !== undefined && (
                    <div className="classifica-card-posizione">
                        {posizione}
                    </div>
                )}
                <div className="classifica-card-contenuto">
                    {ricetta.image && (
                        <img src={ricetta.image} alt={ricetta.title} className="classifica-card-image" />
                    )}
                    <div className="classifica-card-dettagli">
                        <h3>{ricetta.title || "Ricetta senza nome"}</h3>
                        {voti !== undefined && <p>{voti} voti</p>}

                        {espansa && (
                            <div className="classifica-card-espanso">
                                {haIstruzioni ? (
                                    <>
                                        <p>Istruzioni di preparazione:</p>
                                        <ol>
                                            {steps.map((passaggio) => (
                                                <li key={passaggio.number}>
                                                    {passaggio.step}
                                                </li>
                                            ))}
                                        </ol>
                                    </>
                                ) : (
                                    <p className="nessuna-istruzione">Passaggi non disponibili</p>
                                )}
                                {graficaCommenti}
                            </div>
                        )}
                    </div>
                </div>

                <button
                    className="classifica-btn-espandi"
                    onClick={() => setEspansa(!espansa)}
                >
                    {espansa ? 'Mostra Meno ▲' : 'Mostra di più ▼'}
                </button>
            </div>
        );
    }

    // Layout a griglia (default) - Usato in Home.jsx e Preferiti.jsx
    const ricettaIdNumerico = Number(ricetta.id);
    const isLiked = preferiti.includes(ricetta.id) || preferiti.includes(ricettaIdNumerico);

    return (
        <div className="ricetta-card">
            <div className="ricetta-img-container">
                {ricetta.image && (
                    <img src={ricetta.image} alt={ricetta.title} className="ricetta-img" />
                )}
                {gestisciLike && (
                    <button onClick={() => gestisciLike(ricetta)} className="bottone-like">
                        {isLiked ? '❤️' : '♡'}
                    </button>
                )}
            </div>

            <h3 className="ricetta-titolo">{ricetta.title || "Ricetta senza nome"}</h3>

            {/* Lista degli ingredienti da comprare (se presenti) */}
            {missedIngredients && missedIngredients.length > 0 && (
                <div className="ricetta-ingredienti">
                    <p className="ingredienti-sottotitolo">Da comprare:</p>
                    <ul className="lista-spesa">
                        {missedIngredients.map((ing, i) => (
                            <li key={i}>
                                <strong>{ing.amount} {ing.unitShort}</strong> {ing.name}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {showInstructions && (
                <>
                    <button
                        className="bottone-istruzioni"
                        onClick={() => setEspansa(!espansa)}
                    >
                        {espansa ? "Nascondi Istruzioni ▲" : "Leggi Ricetta ▼"}
                    </button>

                    {espansa && (
                        <div className="istruzioni-container">
                            {haIstruzioni ? (
                                <ol className="lista-istruzioni">
                                    {steps.map((passaggio) => (
                                        <li key={passaggio.number}>{passaggio.step}</li>
                                    ))}
                                </ol>
                            ) : (
                                <p className="nessuna-istruzione">Passaggi non disponibili</p>
                            )}
                            {graficaCommenti}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default CardRicetta;
