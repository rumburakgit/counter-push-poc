package com.example.counter.event;

import org.springframework.context.ApplicationEvent;

public class CounterUpdatedEvent extends ApplicationEvent {

    private final long newValue;

    public CounterUpdatedEvent(Object source, long newValue) {
        super(source);
        this.newValue = newValue;
    }

    public long getNewValue() { return newValue; }
}
