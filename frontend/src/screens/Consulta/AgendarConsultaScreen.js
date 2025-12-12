import React, { useState, useEffect } from "react";
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, TextInput
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import api from "../../services/api";

export default function AgendarConsultaScreen({ navigation }) {

  const [medicos, setMedicos] = useState([]);
  const [pacientes, setPacientes] = useState([]);

  const [medicoId, setMedicoId] = useState(null);
  const [pacienteId, setPacienteId] = useState(null);
  const [dataTexto, setDataTexto] = useState('');
  const [horaTexto, setHoraTexto] = useState('');

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const [resMedicos, resPacientes] = await Promise.all([
        api.get("/medicos?size=100"),
        api.get("/pacientes?size=100")
      ]);
      setMedicos(resMedicos.data.content || []);
      setPacientes(resPacientes.data.content || []);
    } catch (e) {
      console.log("Erro ao carregar dados:", e);
    }
  };

  const agendar = async () => {
    if (!medicoId || !pacienteId) {
      Alert.alert("Erro", "Selecione o médico e o paciente.");
      return;
    }

    if (!dataTexto || !horaTexto) {
      Alert.alert("Erro", "Preencha a data e o horário.");
      return;
    }

    // Converte DD/MM/YYYY para ISO
    const partes = dataTexto.split('/');
    if (partes.length !== 3) {
      Alert.alert("Erro", "Data inválida. Use DD/MM/AAAA");
      return;
    }

    const [dia, mes, ano] = partes;
    const dataISO = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}T${horaTexto}:00`;

    try {
      await api.post("/consultas", {
        idMedico: medicoId,
        idPaciente: pacienteId,
        dataHora: dataISO
      });

      Alert.alert("Sucesso", "Consulta agendada!");
      navigation.goBack();

    } catch (e) {
      console.log("Erro ao agendar:", e);
      const msg = e.response?.data?.message || "Não foi possível agendar.";
      Alert.alert("Erro", msg);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scroll}>

        <Text style={styles.title}>Agendar Consulta</Text>

        <Text style={styles.label}>Paciente</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={pacienteId}
            onValueChange={setPacienteId}
          >
            <Picker.Item label="Selecione o paciente..." value={null} />
            {pacientes.map(p => (
              <Picker.Item key={p.id} label={p.nome} value={p.id} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Médico</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={medicoId}
            onValueChange={setMedicoId}
          >
            <Picker.Item label="Selecione o médico..." value={null} />
            {medicos.map(m => (
              <Picker.Item 
                key={m.id} 
                label={`${m.nome} - ${m.especialidade}`} 
                value={m.id} 
              />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Data (DD/MM/AAAA)</Text>
        <TextInput
          style={styles.dateButton}
          placeholder="Ex: 25/12/2025"
          value={dataTexto}
          onChangeText={setDataTexto}
          keyboardType="numeric"
          maxLength={10}
        />

        <Text style={styles.label}>Horário (HH:MM)</Text>
        <TextInput
          style={styles.dateButton}
          placeholder="Ex: 14:30"
          value={horaTexto}
          onChangeText={setHoraTexto}
          keyboardType="numeric"
          maxLength={5}
        />

      </ScrollView>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.save} onPress={agendar}>
          <Text style={styles.saveText}>Agendar Consulta</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancel} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scroll: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#555',
    marginTop: 12,
    marginBottom: 8,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  dateButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333',
  },
  buttons: {
    padding: 16,
    gap: 10,
  },
  save: {
    backgroundColor: '#28a745',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  saveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancel: {
    backgroundColor: '#ccc',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelText: {
    color: '#333',
    fontSize: 16,
  },
});