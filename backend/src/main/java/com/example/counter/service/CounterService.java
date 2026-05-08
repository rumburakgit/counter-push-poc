package com.example.counter.service;

import com.example.counter.event.CounterUpdatedEvent;
import com.example.counter.model.Counter;
import com.example.counter.repository.CounterRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CounterService {

    private final CounterRepository repo;
    private final ApplicationEventPublisher publisher;

    public CounterService(CounterRepository repo, ApplicationEventPublisher publisher) {
        this.repo = repo;
        this.publisher = publisher;
    }

    public long getCounterValue() {
        return getOrCreate().getValue();
    }

    public long increment() {
        Counter c = getOrCreate();
        c.setValue(c.getValue() + 1);
        repo.save(c);
        publisher.publishEvent(new CounterUpdatedEvent(this, c.getValue()));
        return c.getValue();
    }

    private Counter getOrCreate() {
        return repo.findById(1L).orElseGet(() -> {
            Counter c = new Counter();
            c.setId(1L);
            c.setValue(0L);
            return repo.save(c);
        });
    }
}
