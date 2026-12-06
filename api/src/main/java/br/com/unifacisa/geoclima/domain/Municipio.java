package br.com.unifacisa.geoclima.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Entity
@Table(name = "municipio")
@Getter @Setter
public class Municipio {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "codigo_ibge", nullable = false, unique = true)
    private String codigoIbge;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false)
    private String uf;

    protected Municipio() {
    }

}
