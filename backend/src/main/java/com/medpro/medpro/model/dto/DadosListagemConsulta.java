package com.medpro.medpro.model.dto;

import com.medpro.medpro.model.entity.Consulta;
import java.time.LocalDateTime;

public record DadosListagemConsulta(
        Long id,
        Long idMedico,
        String nomeMedico,
        Long idPaciente,
        String nomePaciente,
        LocalDateTime dataHora,
        String especialidade,
        boolean cancelada,
        String motivoCancelamento) {

    public DadosListagemConsulta(Consulta consulta) {
        this(
            consulta.getId(),
            consulta.getMedico().getId(),
            consulta.getMedico().getNome(),
            consulta.getPaciente().getId(),
            consulta.getPaciente().getNome(),
            consulta.getDataHoraConsulta(),
            consulta.getMedico().getEspecialidade().name(),
            consulta.isCancelada(),
            consulta.getMotivoCancelamento() != null 
                ? consulta.getMotivoCancelamento().name() 
                : null
        );
    }
}