// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Importa todos os componentes de tela
import Splash from './src/screens/Splash/Splash';
import MenuScreen from './src/screens/Menu/MenuScreen';
import Medico from './src/screens/Medico/Medico';
import Paciente from './src/screens/Paciente/Paciente';
import Consulta from './src/screens/Consulta/Consulta';
import CadastroEdicaoMedicoScreen from './src/screens/Medico/CadastroEdicaoMedicoScreen';
import CadastroEdicaoPacienteScreen from './src/screens/Paciente/CadastroEdicaoPacienteScreen';
import AgendarConsultaScreen from './src/screens/Consulta/AgendarConsultaScreen';

const Stack = createStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Splash">
        <Stack.Screen name="Splash" component={Splash} options={{ headerShown: false }} />
        <Stack.Screen name="Menu" component={MenuScreen} options={{ title: 'Menu Principal' }} />
        
        <Stack.Screen name="Medicos" component={Medico} options={{ title: 'Médico(a)s' }} />
        <Stack.Screen name="Pacientes" component={Paciente} options={{ title: 'Pacientes' }} />
        <Stack.Screen name="Consultas" component={Consulta} options={{ title: 'Consultas' }} />

        <Stack.Screen name="MedicoForm" component={CadastroEdicaoMedicoScreen} options={{ title: 'Gerenciar Médico' }}/>
        <Stack.Screen name="CadastroEdicaoPacienteScreen" component={CadastroEdicaoPacienteScreen} />
        <Stack.Screen name="AgendarConsultaScreen" component={AgendarConsultaScreen} options={{ title: 'Agendar Consulta' }}/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;