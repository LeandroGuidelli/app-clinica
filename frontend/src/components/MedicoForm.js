import React, { useState, useEffect } from 'react';
import { 
  View, Text, TextInput, ScrollView, StyleSheet, 
  TouchableOpacity, Alert, Platform, KeyboardAvoidingView
} from 'react-native';

import { Picker } from '@react-native-picker/picker';

const especialidades = [
  'CARDIOLOGIA', 'PEDIATRIA', 'DERMATOLOGIA', 'GINECOLOGIA',
  'NEUROLOGIA', 'OFTALMOLOGIA', 'CLINICA_GERAL'
];

const initialMedicoState = {
  nome: '',
  especialidade: especialidades[0],
  crm: '',
  email: '',
  telefone: '',
  logradouro: '',
  numero: '',
  complemento: '',
  bairro: '',
  cidade: '',
  uf: '',
  cep: '',
};

const MedicoForm = ({ medico, onSave, onCancel, navigation }) => {
  const [formData, setFormData] = useState(medico || initialMedicoState);
  const [errors, setErrors] = useState({});

  const isEditing = !!medico;
  const buttonTitle = isEditing ? "Salvar Alterações" : "Concluir Cadastro";

  useEffect(() => {
    setFormData(medico || initialMedicoState);
  }, [medico]);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const updated = { ...errors };
      delete updated[name];
      setErrors(updated);
    }
  };

  const validate = () => {
    let ok = true;
    const newErrors = {};

    const required = [
      "nome", "telefone", "logradouro", "numero", 
      "bairro", "cidade", "uf", "cep"
    ];

    if (!isEditing) {
      required.push("email", "crm", "especialidade");
    }

    required.forEach(field => {
      if (!formData[field] || formData[field].trim() === "") {
        newErrors[field] = "Campo obrigatório";
        ok = false;
      }
    });

    if (formData.cep && !/^\d{8}$/.test(formData.cep)) {
      newErrors.cep = "CEP deve ter 8 dígitos";
      ok = false;
    }

    setErrors(newErrors);
    return ok;
  };

  const handleSubmit = () => {
    if (!validate()) {
      Alert.alert("Atenção", "Preencha os campos obrigatórios.");
      return;
    }

    let payload = {};

    if (isEditing) {
      payload = {
        id: medico.id,
        nome: formData.nome,
        telefone: formData.telefone,
        endereco: {
          logradouro: formData.logradouro,
          numero: formData.numero,
          complemento: formData.complemento,
          bairro: formData.bairro,
          cidade: formData.cidade,
          uf: formData.uf.toUpperCase(),
          cep: formData.cep,
        }
      };
    } else {
      payload = {
        nome: formData.nome,
        email: formData.email,
        telefone: formData.telefone,
        crm: formData.crm,
        especialidade: formData.especialidade,
        endereco: {
          logradouro: formData.logradouro,
          numero: formData.numero,
          complemento: formData.complemento,
          bairro: formData.bairro,
          cidade: formData.cidade,
          uf: formData.uf.toUpperCase(),
          cep: formData.cep,
        }
      };
    }

    onSave(payload);
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        style={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        
        <Text style={styles.title}>
          {isEditing ? "Editar Médico" : "Cadastrar Médico"}
        </Text>

        {/* Nome */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Nome</Text>
          <TextInput
            style={[formStyles.input, errors.nome && formStyles.inputError]}
            value={formData.nome}
            onChangeText={(t) => handleChange("nome", t)}
            placeholder="Nome completo"
          />
          {errors.nome && <Text style={formStyles.errorText}>{errors.nome}</Text>}
        </View>

        {!isEditing && (
          <>
            {/* Especialidade */}
            <Text style={formStyles.label}>Especialidade</Text>
            <View style={formStyles.pickerWrapper}>
              <Picker
                selectedValue={formData.especialidade}
                onValueChange={(v) => handleChange("especialidade", v)}
              >
                {especialidades.map(e => (
                  <Picker.Item key={e} label={e} value={e} />
                ))}
              </Picker>
            </View>

            {/* CRM */}
            <View style={formStyles.inputGroup}>
              <Text style={formStyles.label}>CRM</Text>
              <TextInput
                style={[formStyles.input, errors.crm && formStyles.inputError]}
                value={formData.crm}
                onChangeText={(t) => handleChange("crm", t)}
                placeholder="Ex: 123456"
              />
              {errors.crm && <Text style={formStyles.errorText}>{errors.crm}</Text>}
            </View>

            {/* Email */}
            <View style={formStyles.inputGroup}>
              <Text style={formStyles.label}>Email</Text>
              <TextInput
                style={[formStyles.input, errors.email && formStyles.inputError]}
                value={formData.email}
                onChangeText={(t) => handleChange("email", t)}
                placeholder="email@exemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {errors.email && <Text style={formStyles.errorText}>{errors.email}</Text>}
            </View>
          </>
        )}

        {/* Telefone */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Telefone</Text>
          <TextInput
            style={[formStyles.input, errors.telefone && formStyles.inputError]}
            value={formData.telefone}
            onChangeText={(t) => handleChange("telefone", t)}
            placeholder="(00) 00000-0000"
            keyboardType="phone-pad"
          />
          {errors.telefone && <Text style={formStyles.errorText}>{errors.telefone}</Text>}
        </View>

        <Text style={styles.section}>Endereço</Text>

        {/* Logradouro */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Logradouro</Text>
          <TextInput
            style={[formStyles.input, errors.logradouro && formStyles.inputError]}
            value={formData.logradouro}
            onChangeText={(t) => handleChange("logradouro", t)}
            placeholder="Rua, Avenida..."
          />
          {errors.logradouro && <Text style={formStyles.errorText}>{errors.logradouro}</Text>}
        </View>

        {/* Número */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Número</Text>
          <TextInput
            style={[formStyles.input, errors.numero && formStyles.inputError]}
            value={formData.numero}
            onChangeText={(t) => handleChange("numero", t)}
            placeholder="123"
            keyboardType="numeric"
          />
          {errors.numero && <Text style={formStyles.errorText}>{errors.numero}</Text>}
        </View>

        {/* Complemento */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Complemento</Text>
          <TextInput
            style={formStyles.input}
            value={formData.complemento}
            onChangeText={(t) => handleChange("complemento", t)}
            placeholder="Apto, Sala... (opcional)"
          />
        </View>

        {/* Bairro */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Bairro</Text>
          <TextInput
            style={[formStyles.input, errors.bairro && formStyles.inputError]}
            value={formData.bairro}
            onChangeText={(t) => handleChange("bairro", t)}
            placeholder="Bairro"
          />
          {errors.bairro && <Text style={formStyles.errorText}>{errors.bairro}</Text>}
        </View>

        {/* Cidade */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>Cidade</Text>
          <TextInput
            style={[formStyles.input, errors.cidade && formStyles.inputError]}
            value={formData.cidade}
            onChangeText={(t) => handleChange("cidade", t)}
            placeholder="Cidade"
          />
          {errors.cidade && <Text style={formStyles.errorText}>{errors.cidade}</Text>}
        </View>

        {/* UF */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>UF</Text>
          <TextInput
            style={[formStyles.input, errors.uf && formStyles.inputError]}
            value={formData.uf}
            onChangeText={(t) => handleChange("uf", t.toUpperCase())}
            placeholder="SP"
            maxLength={2}
            autoCapitalize="characters"
          />
          {errors.uf && <Text style={formStyles.errorText}>{errors.uf}</Text>}
        </View>

        {/* CEP */}
        <View style={formStyles.inputGroup}>
          <Text style={formStyles.label}>CEP</Text>
          <TextInput
            style={[formStyles.input, errors.cep && formStyles.inputError]}
            value={formData.cep}
            onChangeText={(t) => handleChange("cep", t)}
            placeholder="00000000"
            keyboardType="numeric"
            maxLength={8}
          />
          {errors.cep && <Text style={formStyles.errorText}>{errors.cep}</Text>}
        </View>

        <View style={{ height: 20 }} />

      </ScrollView>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.save} onPress={handleSubmit}>
          <Text style={styles.saveText}>{buttonTitle}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.cancel} onPress={onCancel || (() => navigation.goBack())}>
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scroll: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 20 },
  section: { marginTop: 20, marginBottom: 10, fontWeight: "bold", color: "#007AFF", fontSize: 16 },
  buttons: {
    flexDirection: "row",
    padding: 10,
    borderTopWidth: 1,
    borderColor: "#ddd"
  },
  save: {
    flex: 1, padding: 15, backgroundColor: "#007AFF",
    marginRight: 5, borderRadius: 8, alignItems: "center"
  },
  cancel: {
    flex: 1, padding: 15, backgroundColor: "#6c757d",
    marginLeft: 5, borderRadius: 8, alignItems: "center"
  },
  saveText: { color: "#fff", fontWeight: "bold" },
  cancelText: { color: "#fff", fontWeight: "bold" }
});

const formStyles = StyleSheet.create({
  inputGroup: { marginBottom: 12 },
  label: { fontWeight: "600", marginBottom: 4, color: "#333" },
  input: {
    borderWidth: 1, 
    borderColor: "#ccc",
    backgroundColor: "#f9f9f9",
    borderRadius: 8, 
    padding: 12,
    fontSize: 16,
    color: "#333"
  },
  pickerWrapper: {
    borderWidth: 1, 
    borderColor: "#ccc",
    borderRadius: 8, 
    backgroundColor: "#f9f9f9",
    marginBottom: 12
  },
  inputError: {
    borderColor: "red", 
    borderWidth: 2
  },
  errorText: { color: "red", fontSize: 12, marginTop: 4 }
});

export default MedicoForm;