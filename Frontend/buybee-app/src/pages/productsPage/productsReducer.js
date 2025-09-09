// productsReducer.js
// Ovaj fajl sadrži reducer funkciju za upravljanje listom proizvoda u React aplikaciji.
// Reducer se koristi sa useReducer hook-om i omogućava centralizovano upravljanje stanjima (dodavanje, izmena, brisanje, setovanje proizvoda).

export const productActions = {
    SET: "SET",
    ADD: "ADD",
    UPDATE: "UPDATE",
    DELETE: "DELETE",
};
// Funkcija productsReducer prima trenutno stanje (state) i akciju (action)
// Na osnovu action.type određuje šta treba da se desi sa state-om
export function productsReducer(state, action) {
    switch (action.type) {
        case productActions.SET:
            // Postavlja celu listu proizvoda (npr. kad se učitaju sa servera)
            // action.payload treba da bude niz proizvoda
            return action.payload;
        case productActions.ADD:
            // Dodaje novi proizvod u listu
            // action.payload treba da bude objekat proizvoda
            return [...state, action.payload];
        case productActions.UPDATE:
            // Menja postojeći proizvod (po id-u)
            // action.payload treba da bude objekat proizvoda sa izmenjenim podacima
            return state.map((p) =>
                p.id === action.payload.id ? action.payload : p
            );
        case productActions.DELETE:
            // Briše proizvod iz liste (po id-u)
            // action.payload treba da bude id proizvoda koji se briše
            return state.filter((p) => p.id !== action.payload);
        default:
            // Ako akcija nije prepoznata, vraća nepromenjeno stanje
            return state;
    }
}
