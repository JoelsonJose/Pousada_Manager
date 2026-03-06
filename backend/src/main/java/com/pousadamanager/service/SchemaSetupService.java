package com.pousadamanager.service;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SchemaSetupService {

    private final JdbcTemplate jdbcTemplate;

    @PostConstruct
    public void init() {
        System.out.println("Schema Setup: verificado.");
        // We are now mapping directly to the Portuguese columns created by the import.
        // No schema migration needed.
    }
}
