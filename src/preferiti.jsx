import { useState, useEffect } from "react";
import "./preferiti.css";
import { db } from "./firebase";
import { doc, getDoc, getDocs, collection, query, where, documentId, updateDoc, arrayRemove, setDoc, increment } from "firebase/firestore";
import Header from "./Header";
import CardRicetta from "./CardRicetta";


function Preferiti({ cambiaPagina, utente }) {
    const [listaRicette, setListaRicette] = useState([]);

    // query per ottenere i preferiti dell'utente
    useEffect(() => {
        if (!utente) {
            setListaRicette([]);
            return;
        }

        const caricaPreferiti = async () => {
            try {
                const docRef = doc(db, "utenti", utente.uid);

                // preferiti= documento dell'utente loggato
                const preferiti = await getDoc(docRef);

                if (preferiti.exists()) {
                    const preferitiArray = preferiti.data().preferiti || [];
                    console.log("ID preferiti dell'utente:", preferitiArray);

                    if (preferitiArray.length > 0) {
                        // Converto gli ID numerici in stringhe per confrontarli con i nomi dei documenti
                        const preferitiArrayConvertito = preferitiArray.map((preferito) => {
                            return String(preferito);
                        });

                        // Creo la query di ricerca filtrando solo gli ID corrispondenti
                        const q = query(
                            collection(db, "ricette_voti"),
                            where(documentId(), "in", preferitiArrayConvertito)
                        );


                        const risultato_query = await getDocs(q);
                        const lista = [];
                        risultato_query.forEach((doc) => {
                            lista.push({ id: doc.id, ...doc.data() });
                        });

                        setListaRicette(lista);
                    } else {
                        console.log("Non hai ancora ricette preferite!");
                        setListaRicette([]);
                    }
                } else {
                    console.log("Il documento dell'utente non esiste!");
                    setListaRicette([]);
                }
            } catch (error) {
                console.log("Errore durante il recupero dei dati:", error);
            }
        };

        caricaPreferiti();
    }, [utente]); // Riesegui se l'utente loggato cambia

    const gestisciLike = async (ricetta) => {
        if (!utente) return;

        const ricettaId = ricetta.id;
        const ricettaIdNumero = Number(ricettaId);
        const ricettaIdStringa = String(ricettaId);

        try {
            const userDocRef = doc(db, "utenti", utente.uid);
            const votoDocRef = doc(db, "ricette_voti", ricettaIdStringa);

            // Rimuove l'ID dai preferiti dell'utente su Firestore
            await updateDoc(userDocRef, {
                preferiti: arrayRemove(ricettaIdNumero, ricettaIdStringa)
            });

            // Decrementa il contatore globale di voti per la ricetta
            await setDoc(votoDocRef, {
                voti: increment(-1)
            }, { merge: true });

            // Aggiorna lo stato locale per far sparire la ricetta immediatamente dalla griglia
            setListaRicette((precedente) =>
                precedente.filter((item) => String(item.id) !== ricettaIdStringa)
            );

        } catch (error) {
            console.error("Errore durante la rimozione dai preferiti:", error);
        }
    };

    return (
        <div className="preferiti-page">
            <Header>
                <button onClick={() => cambiaPagina('home')}>Torna alla Home</button>
            </Header>

            <div className="preferiti-container">
                <h1>I Miei Preferiti</h1>

                {listaRicette.length > 0 ? (
                    <div className="ricette-griglia">
                        {listaRicette.map((ricetta) => (
                            <CardRicetta
                                utente={utente}
                                key={ricetta.id}
                                ricetta={ricetta}
                                layout="grid"
                                preferiti={listaRicette.map(r => Number(r.id))}
                                gestisciLike={gestisciLike}
                            />
                        ))}
                    </div>
                ) : (
                    <p className="nessun-preferito">Non hai ancora ricette preferite!</p>
                )}
            </div>
        </div>
    );
}

export default Preferiti;