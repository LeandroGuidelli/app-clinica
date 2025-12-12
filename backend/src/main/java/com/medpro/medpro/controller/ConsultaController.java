package com.medpro.medpro.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.medpro.medpro.model.dto.*;
import com.medpro.medpro.repository.ConsultaRepository;
import com.medpro.medpro.service.ConsultaService;

import jakarta.transaction.Transactional;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/consultas")
public class ConsultaController {

    @Autowired
    private ConsultaService service;

    @Autowired
    private ConsultaRepository consultaRepository;

    @GetMapping
    public ResponseEntity<Page<DadosListagemConsulta>> listar(Pageable paginacao) {
        var page = consultaRepository.findAll(paginacao)
                .map(DadosListagemConsulta::new);
        return ResponseEntity.ok(page);
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> agendar(@RequestBody @Valid DadosAgendamentoConsulta dados) {
        var consulta = service.agendar(dados);
        return ResponseEntity.ok(new DadosDetalhamentoConsulta(consulta));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> cancelar(@PathVariable Long id, @RequestBody @Valid DadosCancelamentoConsulta dados) {
        service.cancelar(id, dados);
        return ResponseEntity.noContent().build();
    }
}