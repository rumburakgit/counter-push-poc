package com.example.counter.controller;

import com.example.counter.service.CounterService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/counter")
public class CounterRestController {

    private final CounterService service;

    public CounterRestController(CounterService service) {
        this.service = service;
    }

    @GetMapping
    public Map<String, Long> get() {
        return Map.of("value", service.getCounterValue());
    }

    @PostMapping("/increment")
    public Map<String, Long> increment() {
        return Map.of("value", service.increment());
    }
}
