package com.example.data.entities;

import com.example.data.enums.HttpMethod;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;
import jakarta.persistence.*;
import jakarta.persistence.criteria.CriteriaBuilder;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Where;

import java.time.LocalDateTime;


@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Where(clause = "IsDeleted = false")
@Table(name = "Mocks")
public class Mocks extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    public Long id;

    @Column(name = "ApiSettingId")
    public Long apiSettingId;

    @Column(name = "Path")
    public String path;

    @Column(name = "HttpMethod")
    public HttpMethod httpMethod;

    @Column(name = "Response", columnDefinition = "TEXT")
    public String response;

    @Column(name = "Description")
    public String description;

    @Column(name = "Delay")
    public Integer delay;

    @Column(name = "StatusCode")
    public Integer statusCode;

    @Column(name = "IsEnabled")
    public boolean isEnabled;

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
