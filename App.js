import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const Fiocco = ({ delay, duration, left }) => {
  const translateY = useRef(new Animated.Value(-50)).current;
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateSnow = () => {
      translateY.setValue(-50);
      translateX.setValue(0);
      
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 900,
          duration: duration,
          delay: delay,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(translateX, {
            toValue: 20,
            duration: duration / 2,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: -20,
            duration: duration / 2,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => animateSnow());
    };

    animateSnow();
  }, []);

  return (
    <Animated.Text
      style={[
        styles.fiocco,
        {
          left: `${left}%`,
          transform: [{ translateY }, { translateX }],
        },
      ]}
    >
      ❄️
    </Animated.Text>
  );
};

const NomeItem = ({ nome, onDelete }) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const colorAnim = useRef(new Animated.Value(0)).current;

  const handleDelete = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: false,
      }),
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.1,
          duration: 200,
          useNativeDriver: false,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0,
          duration: 600,
          useNativeDriver: false,
        }),
      ]),
      Animated.timing(colorAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: false,
      }),
    ]).start(() => {
      onDelete();
    });
  };

  const backgroundColor = colorAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['#f0f8ff', '#ff6347', '#ff4500'],
  });

  return (
    <Animated.View
      style={[
        styles.nomeItem,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          backgroundColor: backgroundColor,
        },
      ]}
    >
      <Text style={styles.nomeText}>{nome}</Text>
      <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
        <MaterialIcons name="delete" size={24} color="#c41e3a" />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function App() {
  const [nome, setNome] = useState('');
  const [listaNomi, setListaNomi] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [combinazioniProibite, setCombinazioniProibite] = useState([]);
  const [paginaCorrente, setPaginaCorrente] = useState('home'); // 'home' o 'risultati'
  const [estrazioni, setEstrazioni] = useState([]);
  const [indiceCorrente, setIndiceCorrente] = useState(0);

  const aggiungiNome = () => {
    if (nome.trim()) {
      setListaNomi([...listaNomi, nome.trim()]);
      setNome('');
    }
  };

  const eliminaNome = (index) => {
    const nomeEliminato = listaNomi[index];
    const nuovaLista = listaNomi.filter((_, i) => i !== index);
    setListaNomi(nuovaLista);
    
    // Rimuovi anche le combinazioni proibite che includono questo nome
    const nuoveCombinazioni = combinazioniProibite.filter(combinazione => {
      const [nome1, nome2] = combinazione.split('-');
      return nome1 !== nomeEliminato && nome2 !== nomeEliminato;
    });
    setCombinazioniProibite(nuoveCombinazioni);
  };

  const svuotaLista = () => {
    setListaNomi([]);
    setCombinazioniProibite([]);
  };

  const toggleCombinazione = (nome1, nome2) => {
    const chiave = `${nome1}-${nome2}`;
    if (combinazioniProibite.includes(chiave)) {
      setCombinazioniProibite(combinazioniProibite.filter(c => c !== chiave));
    } else {
      setCombinazioniProibite([...combinazioniProibite, chiave]);
    }
  };

  const isCombinazoneProibita = (nome1, nome2) => {
    return combinazioniProibite.includes(`${nome1}-${nome2}`);
  };

  const estrai = () => {
    if (listaNomi.length < 2) {
      Alert.alert('Errore', 'Devi avere almeno 2 nomi nella lista!');
      return;
    }
    
    // Apro la modale per selezionare le combinazioni proibite
    setModalVisible(true);
  };

  const generaCoppie = (nomi, proibite) => {
    // Algoritmo per generare un ciclo dove ogni persona dona a un'altra
    const n = nomi.length;
    const permutazione = [...nomi];
    
    // Shuffle con controllo delle combinazioni proibite
    for (let i = n - 1; i > 0; i--) {
      let j;
      let tentativo = 0;
      const maxTentativi = 100;
      
      do {
        j = Math.floor(Math.random() * (i + 1));
        tentativo++;
        
        if (tentativo > maxTentativi) {
          // Se non trova una soluzione, ricomincia
          return generaCoppie(nomi, proibite);
        }
      } while (i === j || proibite.includes(`${permutazione[i]}-${permutazione[j]}`));
      
      [permutazione[i], permutazione[j]] = [permutazione[j], permutazione[i]];
    }
    
    // Crea le coppie: ogni persona dona alla successiva (l'ultima dona alla prima)
    const coppie = [];
    for (let i = 0; i < n; i++) {
      const donatore = nomi[i];
      const ricevente = permutazione[i];
      
      // Evita che una persona doni a se stessa e rispetta le proibizioni
      if (donatore === ricevente || proibite.includes(`${donatore}-${ricevente}`)) {
        return generaCoppie(nomi, proibite);
      }
      
      coppie.push({ donatore, ricevente });
    }
    
    return coppie;
  };

  const procediConEstrazione = () => {
    setModalVisible(false);
    const coppie = generaCoppie(listaNomi, combinazioniProibite);
    setEstrazioni(coppie);
    setIndiceCorrente(0);
    setPaginaCorrente('risultati');
  };

  const estrazioneSuccessiva = () => {
    if (indiceCorrente < estrazioni.length - 1) {
      setIndiceCorrente(indiceCorrente + 1);
    } else {
      // Torna alla home
      setPaginaCorrente('home');
      setIndiceCorrente(0);
      setEstrazioni([]);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      
      {/* Animazione neve */}
      {[...Array(30)].map((_, i) => (
        <Fiocco
          key={i}
          delay={i * 200}
          duration={8000 + Math.random() * 4000}
          left={Math.random() * 100}
        />
      ))}
      
      {paginaCorrente === 'home' ? (
        <>
          {/* Input e bottone aggiungi */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Aggiungi nome"
              value={nome}
              onChangeText={setNome}
              onSubmitEditing={aggiungiNome}
            />
            <TouchableOpacity style={styles.buttonAggiungi} onPress={aggiungiNome}>
              <Text style={styles.buttonText}>Aggiungi</Text>
            </TouchableOpacity>
          </View>

          {/* Box lista nomi */}
          <View style={styles.listContainer}>
            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>Lista nomi</Text>
              {listaNomi.length > 0 && (
                <TouchableOpacity onPress={svuotaLista} style={styles.svuotaButton}>
                  <MaterialIcons name="delete-sweep" size={24} color="#c41e3a" />
                  <Text style={styles.svuotaText}>Svuota</Text>
                </TouchableOpacity>
              )}
            </View>
            <ScrollView style={styles.scrollView}>
              {listaNomi.map((item, index) => (
                <NomeItem 
                  key={`${item}-${index}`}
                  nome={item} 
                  onDelete={() => eliminaNome(index)} 
                />
              ))}
            </ScrollView>
          </View>

          {/* Bottone Genera in fondo */}
          <TouchableOpacity style={styles.buttonGenera} onPress={estrai}>
            <Text style={styles.buttonText}>Estrai</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          {/* Pagina Risultati */}
          <View style={styles.risultatiContainer}>
            <Text style={styles.risultatiTitle}>🎄 Estrazione Babbo Natale Segreto 🎁</Text>
            
            {estrazioni.length > 0 && (
              <View style={styles.estrazioneBox}>
                <Text style={styles.donatoreText}>{estrazioni[indiceCorrente].donatore}</Text>
                <Text style={styles.frecciaText}>❄️ ↓ ❄️</Text>
                <Text style={styles.donareText}>deve fare il regalo a</Text>
                <Text style={styles.frecciaText}>❄️ ↓ ❄️</Text>
                <Text style={styles.riceventeText}>{estrazioni[indiceCorrente].ricevente}</Text>
              </View>
            )}

            <TouchableOpacity style={styles.buttonSuccessivo} onPress={estrazioneSuccessiva}>
              <Text style={styles.buttonText}>
                {indiceCorrente < estrazioni.length - 1 ? 'Estrai Seguente' : 'Torna alla Home'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Modale combinazioni proibite */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Combinazioni Proibite</Text>
            <Text style={styles.modalSubtitle}>Seleziona le coppie che non possono essere abbinate:</Text>
            
            <ScrollView style={styles.modalScrollView}>
              {listaNomi.map((nome1, index1) => 
                listaNomi.slice(index1 + 1).map((nome2, index2) => {
                  const isProibita = isCombinazoneProibita(nome1, nome2);
                  return (
                    <TouchableOpacity
                      key={`${index1}-${index1 + index2 + 1}`}
                      style={[
                        styles.combinazioneItem,
                        isProibita && styles.combinazioneProibita
                      ]}
                      onPress={() => toggleCombinazione(nome1, nome2)}
                    >
                      <Text style={styles.combinazioneText}>
                        {nome1} ↔ {nome2}
                      </Text>
                      {isProibita && (
                        <MaterialIcons name="block" size={20} color="#c41e3a" />
                      )}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Annulla</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={procediConEstrazione}
              >
                <Text style={styles.modalButtonText}>Continua</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1929',
    padding: 20,
    paddingTop: 60,
  },
  fiocco: {
    position: 'absolute',
    top: 0,
    fontSize: 16,
    opacity: 0.8,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },
  input: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#c41e3a',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  buttonAggiungi: {
    backgroundColor: '#c41e3a',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  listContainer: {
    flex: 1,
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 6,
    borderStyle: 'dashed',
    borderColor: '#c41e3a',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#165b33',
  },
  svuotaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#ffe0e0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#c41e3a',
  },
  svuotaText: {
    color: '#c41e3a',
    fontSize: 14,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  nomeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginVertical: 3,
    backgroundColor: '#f0f8ff',
    borderRadius: 5,
    borderLeftWidth: 3,
    borderLeftColor: '#c41e3a',
  },
  nomeText: {
    fontSize: 16,
    flex: 1,
  },
  deleteButton: {
    padding: 5,
  },
  buttonGenera: {
    backgroundColor: '#165b33',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 25,
    width: '90%',
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#165b33',
    marginBottom: 10,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalScrollView: {
    maxHeight: 400,
    marginBottom: 20,
  },
  combinazioneItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    marginVertical: 5,
    backgroundColor: '#f0f8ff',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  combinazioneProibita: {
    backgroundColor: '#ffe0e0',
    borderColor: '#c41e3a',
  },
  combinazioneText: {
    fontSize: 16,
    flex: 1,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#999',
  },
  modalButtonConfirm: {
    backgroundColor: '#165b33',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  risultatiContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  risultatiTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#165b33',
    marginBottom: 40,
    textAlign: 'center',
  },
  estrazioneBox: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 40,
    width: '100%',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#c41e3a',
    marginBottom: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  donatoreText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#c41e3a',
    marginBottom: 15,
  },
  frecciaText: {
    fontSize: 24,
    marginVertical: 10,
  },
  donareText: {
    fontSize: 18,
    color: '#666',
    marginVertical: 10,
    fontStyle: 'italic',
  },
  riceventeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#165b33',
    marginTop: 15,
  },
  buttonSuccessivo: {
    backgroundColor: '#165b33',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});
