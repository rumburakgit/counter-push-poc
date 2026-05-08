package com.example.counter.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "counter")
public class Counter {

    @Id
    private Long id;

    @Column(nullable = false)
    private Long value;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getValue() { return value; }
    public void setValue(Long value) { this.value = value; }
}
