import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, SectionList,
  TouchableOpacity, Platform, LayoutAnimation, UIManager,
  Button, Image, Alert
} from 'react-native';

import api from '../../services/api';
import { useIsFocused } from '@react-navigation/native';

const IconeLupa = require('../../../assets/lupa.png');
const IconeSeta = require('../../../assets/seta.png');

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental &&
    UIManager.setLayoutAnimationEnabledExperimental(true);
}

const formatarData = (dataString) => {
  const data = new Date(dataString);
  return data.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const formatarHora = (dataString) => {
  const data = new Date(dataString);
  return data.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

const groupAndFilterConsultas = (consultas, searchText) => {
  const filtered = consultas.filter(c =>
    c.nomeMedico?.toLowerCase().includes(searchText.toLowerCase()) ||
    c.nomePaciente?.toLowerCase().includes(searchText.toLowerCase())
  );

  const grouped = filtered.reduce((acc, c) => {
    const dataKey = c.dataHora.split('T')[0];
    if (!acc[dataKey]) acc[dataKey] = [];
    acc[dataKey].push(c);
    return acc;
  }, {});

  return Object.keys(grouped)
    .sort()
    .map(dataKey => ({
      title: formatarData(dataKey),
      data: grouped[dataKey].sort((a, b) => 
        new Date(a.dataHora) - new Date(b.dataHora)
      ),
    }));
};

const ConsultaCard = ({ consulta, navigation, onCancelar }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  const getStatusColor = () => {
    if (consulta.cancelada) return '#dc3545';
    const dataConsulta = new Date(consulta.dataHora);
    const agora = new Date();
    return dataConsulta < agora ? '#6c757d' : '#28a745';
  };

  const getStatusText = () => {
    if (consulta.cancelada) return 'Cancelada';
    const dataConsulta = new Date(consulta.dataHora);
    const agora = new Date();
    return dataConsulta < agora ? 'Realizada' : 'Agendada';
  };

  const formatarMotivo = (motivo) => {
    const motivos = {
      'PACIENTE_DESISTIU': 'Paciente desistiu',
      'MEDICO_CANCELOU': 'Médico cancelou',
      'OUTROS': 'Outros motivos'
    };
    return motivos[motivo] || motivo;
  };

  return (
    <View style={cardStyles.card}>
      <TouchableOpacity onPress={toggleExpand} style={cardStyles.mainInfo}>
        <View style={cardStyles.leftContent}>
          <Text style={cardStyles.hora}>{formatarHora(consulta.dataHora)}</Text>
          <View>
            <Text style={cardStyles.paciente}>{consulta.nomePaciente}</Text>
            <Text style={cardStyles.medico}>Dr(a). {consulta.nomeMedico}</Text>
          </View>
        </View>

        <View style={cardStyles.rightContent}>
          <View style={[cardStyles.statusBadge, { backgroundColor: getStatusColor() }]}>
            <Text style={cardStyles.statusText}>{getStatusText()}</Text>
          </View>
          <Image
            source={IconeSeta}
            style={[
              cardStyles.arrowIcon,
              { transform: [{ rotate: isExpanded ? '90deg' : '0deg' }] },
            ]}
          />
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={cardStyles.details}>
          <Text style={cardStyles.detailText}>
            Especialidade: {consulta.especialidade}
          </Text>
          
          {consulta.cancelada && consulta.motivoCancelamento && (
            <Text style={cardStyles.detailTextCancelado}>
              Motivo: {formatarMotivo(consulta.motivoCancelamento)}
            </Text>
          )}

          {!consulta.cancelada && new Date(consulta.dataHora) > new Date() && (
            <View style={cardStyles.actionButtons}>
              <Button
                title="Cancelar Consulta"
                color="#dc3545"
                onPress={() => onCancelar(consulta)}
              />
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const Consulta = ({ navigation }) => {
  const [consultas, setConsultas] = useState([]);
  const [searchText, setSearchText] = useState('');
  const [filtro, setFiltro] = useState('todas');

  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) carregarConsultas();
  }, [isFocused]);

  const carregarConsultas = async () => {
    try {
      const resp = await api.get("/consultas?size=100");
      setConsultas(resp.data.content || []);
    } catch (e) {
      console.log("Erro ao carregar consultas:", e);
    }
  };

  const consultasFiltradas = useMemo(() => {
    if (filtro === 'agendadas') {
      return consultas.filter(c => !c.cancelada && new Date(c.dataHora) > new Date());
    }
    if (filtro === 'canceladas') {
      return consultas.filter(c => c.cancelada);
    }
    return consultas;
  }, [consultas, filtro]);

  const sections = useMemo(
    () => groupAndFilterConsultas(consultasFiltradas, searchText),
    [consultasFiltradas, searchText]
  );

  const handleCancelar = (consulta) => {
    Alert.alert(
      "Cancelar Consulta",
      "Selecione o motivo do cancelamento:",
      [
        { text: "Voltar", style: "cancel" },
        {
          text: "Paciente Desistiu",
          onPress: () => confirmarCancelamento(consulta.id, "PACIENTE_DESISTIU")
        },
        {
          text: "Médico Cancelou",
          onPress: () => confirmarCancelamento(consulta.id, "MEDICO_CANCELOU")
        },
        {
          text: "Outros",
          onPress: () => confirmarCancelamento(consulta.id, "OUTROS")
        }
      ]
    );
  };

  const confirmarCancelamento = async (id, motivo) => {
    try {
      await api.delete(`/consultas/${id}`, {
        data: { motivo }
      });
      Alert.alert("Sucesso", "Consulta cancelada!");
      carregarConsultas();
    } catch (e) {
      console.log("Erro ao cancelar:", e);
      const msg = e.response?.data?.message || "Não foi possível cancelar a consulta.";
      Alert.alert("Erro", msg);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Pesquisar Médico ou Paciente"
          value={searchText}
          onChangeText={setSearchText}
        />
        <Image source={IconeLupa} style={styles.searchIcon} />
      </View>

      <View style={styles.filtrosContainer}>
        <TouchableOpacity
          style={[styles.filtroBtn, filtro === 'todas' && styles.filtroBtnAtivo]}
          onPress={() => setFiltro('todas')}
        >
          <Text style={[styles.filtroText, filtro === 'todas' && styles.filtroTextAtivo]}>
            Todas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filtroBtn, filtro === 'agendadas' && styles.filtroBtnAtivo]}
          onPress={() => setFiltro('agendadas')}
        >
          <Text style={[styles.filtroText, filtro === 'agendadas' && styles.filtroTextAtivo]}>
            Agendadas
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filtroBtn, filtro === 'canceladas' && styles.filtroBtnAtivo]}
          onPress={() => setFiltro('canceladas')}
        >
          <Text style={[styles.filtroText, filtro === 'canceladas' && styles.filtroTextAtivo]}>
            Canceladas
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listWrapper}>
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <ConsultaCard 
              consulta={item} 
              navigation={navigation}
              onCancelar={handleCancelar}
            />
          )}
          renderSectionHeader={({ section: { title } }) => (
            <Text style={styles.sectionHeader}>{title}</Text>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhuma consulta encontrada</Text>
          }
        />
      </View>

      <View style={styles.fixedButtonContainer}>
        <Button
          title="Agendar Nova Consulta"
          onPress={() => navigation.navigate("AgendarConsultaScreen")}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 16,
  },
  searchIcon: {
    width: 20,
    height: 20,
    tintColor: '#888',
  },
  filtrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  filtroBtn: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 4,
    backgroundColor: '#fff',
    borderRadius: 8,
    alignItems: 'center',
    elevation: 1,
  },
  filtroBtnAtivo: {
    backgroundColor: '#007AFF',
  },
  filtroText: {
    fontSize: 14,
    color: '#333',
  },
  filtroTextAtivo: {
    color: '#fff',
    fontWeight: 'bold',
  },
  listWrapper: {
    flex: 1,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    backgroundColor: '#e0e0e0',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginTop: 8,
    textTransform: 'capitalize',
  },
  fixedButtonContainer: {
    paddingVertical: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    marginTop: 40,
    fontSize: 16,
  },
});

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginVertical: 6,
    padding: 12,
    elevation: 2,
  },
  mainInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  hora: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginRight: 12,
    minWidth: 50,
  },
  paciente: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  medico: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  rightContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  arrowIcon: {
    width: 16,
    height: 16,
    tintColor: '#888',
  },
  details: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 12,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  detailTextCancelado: {
    fontSize: 14,
    color: '#dc3545',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  actionButtons: {
    marginTop: 12,
  },
});

export default Consulta;