# 🎄 Babbo Natale Segreto - Secret Santa App

Un'app React Native realizzata con Expo per organizzare l'estrazione del Babbo Natale Segreto con amici e famiglia!

## ✨ Caratteristiche

- **Gestione Lista Nomi**: Aggiungi e rimuovi partecipanti con animazioni di fuoco 🔥
- **Combinazioni Proibite**: Seleziona quali coppie non possono essere abbinate (es. coppie, familiari)
- **Estrazione Casuale**: Algoritmo che genera coppie casuali rispettando le restrizioni
- **Visualizzazione Progressiva**: Mostra un'estrazione alla volta per mantenere il segreto
- **Tema Natalizio**: 
  - Sfondo blu notte con neve che cade ❄️
  - Bordi trattegiati rossi stile candy cane 🍬
  - Colori festivi rosso e verde
  - Emoji natalizie 🎅🎄🎁

## 🚀 Come Iniziare

### Prerequisiti

- Node.js installato
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app sul tuo dispositivo mobile (scarica da App Store o Google Play)

### Installazione

1. Clona o scarica il progetto
2. Naviga nella cartella del progetto:
   ```bash
   cd babbo-natale-segreto
   ```

3. Installa le dipendenze:
   ```bash
   npm install
   ```

4. Avvia l'app:
   ```bash
   npx expo start
   ```

5. Scansiona il QR code con Expo Go (Android) o con la Camera (iOS)

## 📱 Come Usare l'App

1. **Aggiungi Partecipanti**: Inserisci i nomi nel campo di testo e premi "Aggiungi"
2. **Rimuovi Nomi**: Clicca sull'icona del cestino accanto a un nome per rimuoverlo (con animazione di fuoco!)
3. **Svuota Lista**: Usa il bottone "Svuota" per cancellare tutti i nomi
4. **Estrai**: 
   - Premi il bottone "Estrai" (minimo 2 partecipanti)
   - Seleziona le combinazioni proibite nella modale
   - Premi "Continua" per procedere
5. **Visualizza Risultati**: 
   - Mostra un'estrazione alla volta
   - Ogni partecipante vede a chi deve fare il regalo
   - Premi "Estrai Seguente" per il prossimo partecipante
   - Quando finisce, premi "Torna alla Home"

## 🎯 Logica di Estrazione

L'app crea un ciclo completo dove ogni persona dona a un'altra. Ad esempio:
- Stefano → Mona
- Mona → Giulia
- Giulia → Stefano

L'algoritmo garantisce che:
- Nessuno dona a se stesso
- Tutte le combinazioni proibite sono rispettate
- Ogni persona riceve un regalo da qualcun altro

## 🎨 Personalizzazione

I colori e gli stili sono definiti nel file `App.js`. Puoi modificare:
- Colori del tema (rosso `#c41e3a`, verde `#165b33`, blu notte `#0a1929`)
- Numero e velocità dei fiocchi di neve
- Stili dei bottoni e dei bordi

## 📦 Dipendenze Principali

- `expo` - Framework per React Native
- `react-native` - Framework per app mobile
- `@expo/vector-icons` - Icone Material
- `expo-linear-gradient` - Gradienti lineari
- `expo-status-bar` - Gestione status bar

## 🤝 Contributi

Sentiti libero di aprire issues o pull requests per migliorare l'app!

## 📄 Licenza

Progetto open source - usa e modifica come preferisci!

---

🎅 Buon Natale e buon divertimento con il tuo Babbo Natale Segreto! 🎄
