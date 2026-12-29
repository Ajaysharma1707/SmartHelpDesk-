package com.example.user.repository;

import com.example.user.model.TicketAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TicketAssignmentRepository extends JpaRepository<TicketAssignment, Long> {
    List<TicketAssignment> findByTicketIdOrderByAssignedAtDesc(Long ticketId);
    List<TicketAssignment> findByAssignedToOrderByAssignedAtDesc(Long assignedTo);
}
