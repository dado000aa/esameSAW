import { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import './classifica.css';
import Header from './Header';
import CardRicetta from './CardRicetta';

function Classifica({ cambiaPagina, utente }) {
    // Stati per contenere la lista ricette ed il caricamento
    const [ricette, setRicette] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // funzione  per scaricare i dati da Firestore
        const caricaClassifica = async () => {
            try {
                const q = query(
                    collection(db, "ricette_voti"),
                    orderBy("voti", "desc"),
                    limit(10)
                );
                
                const lista_classifica = await getDocs(q);
                const lista = [];

                lista_classifica.forEach((item) => {
                    const data = item.data();
                    // Mostriamo in classifica solo i piatti che hanno ricevuto almeno 1 "Mi piace"
                    if (data.voti && data.voti > 0) {
                        lista.push({
                            id: item.id,
                            voti: data.voti,
                            title: data.title,
                            image: data.image,
                            istruzioni: data.istruzioni || []
                        });
                    }
                });

                // Aggiorniamo la lista nello stato locale
                setRicette(lista);
            } catch (error) {
                console.error("Errore durante il recupero dei dati:", error);
            } finally {
                // Impostiamo loading a false per nascondere la schermata di caricamento
                setLoading(false);
            }
        };

        caricaClassifica();
    }, []);

    return (
        <div className="classifica-page">
            <Header>
                <button onClick={() => cambiaPagina('home')}>Torna al Frigo</button>
            </Header>


            <div className="classifica-container">
                <h1>Le Ricette Più Amate</h1>
                <p>La classifica delle ricette basata sui voti della community!</p>

                {loading ? (
                    <div className="classifica-caricamento">
                        Caricamento classifica...
                    </div>
                ) : (
                    <div className="classifica-lista">
                        {ricette.map((ricetta, index) => {
                            return (
                                <CardRicetta
                                    utente={utente}
                                    key={ricetta.id}
                                    ricetta={ricetta}
                                    layout="row"
                                    posizione={index + 1}
                                    voti={ricetta.voti}
                                />
                            );
                        })}
                        {ricette.length === 0 && (
                            <div className="classifica-vuota">
                                <p>Nessun piatto ha ancora dei mi piace. Torna alla home e clicca sul cuore di qualche piatto per iniziare!</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );

}

export default Classifica;