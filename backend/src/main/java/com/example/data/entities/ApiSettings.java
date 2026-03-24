package com.example.data.entities;

import com.example.data.enums.AuthenticationType;
import com.vladmihalcea.hibernate.type.json.JsonType;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Type;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;
import java.util.Map;

@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Where(clause = "IsDeleted = false")
@Table(name = "ApiSettings")
public class ApiSettings extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    public Long id;

    @Column(name = "ApiUrl")
    public String apiUrl;

    @Column(name = "FriendlyMockUrl")
    public String friendlyMockUrl;

    @Column(name = "AuthenticationType")
    public AuthenticationType authenticationType;

    @Column(name = "Token", columnDefinition = "TEXT")
    public String token;

    @Column(name = "Headers", columnDefinition = "TEXT")
    public String headers;

    @Column(name = "Description")
    public String description;

    @Column(name = "IsDeleted")
    public boolean isDeleted;

    @Column(name = "IpAddress")
    public String ipAddress;

    @Column(name = "CreatedBy")
    public String createdBy;

    @Column(name = "CreatedAt")
    public LocalDateTime createdAt;

    @Column(name = "UpdatedBy")
    public String updatedBy;

    @Column(name = "UpdatedAt")
    public LocalDateTime updatedAt;


}
