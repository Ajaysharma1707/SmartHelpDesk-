package com.example.user.repository;

import com.example.user.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketRepository extends JpaRepository<Ticket, Long> {
    List<Ticket> findByEmployee(String employee);
    List<Ticket> findByAgent(String agent);
    List<Ticket> findByStatus(String status);
    List<Ticket> findByPriority(String priority);
}
