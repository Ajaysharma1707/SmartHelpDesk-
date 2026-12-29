package com.example.user.repository;

import com.example.user.model.UserPermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPermissionRepository extends JpaRepository<UserPermission, Long> {
    List<UserPermission> findByUserId(Long userId);
    Optional<UserPermission> findByUserIdAndPermissionName(Long userId, String permissionName);
    boolean existsByUserIdAndPermissionName(Long userId, String permissionName);
    @org.springframework.transaction.annotation.Transactional
    void deleteByUserIdAndPermissionName(Long userId, String permissionName);
}
