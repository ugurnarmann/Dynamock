package com.example.data.entities;

import com.example.data.enums.HttpMethod;
import io.quarkus.hibernate.orm.panache.PanacheEntityBase;

import jakarta.enterprise.event.Event;
import jakarta.inject.Inject;
import jakarta.persistence.*;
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
@Table(name = "Settings")
public class Settings extends PanacheEntityBase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    public Long id;

    @Column(name = "\"Key\"")
    public String key;

    @Column(name = "Value")
    public String value;

    @Column(name = "Description")
    public String description;

    @Column(name = "IsEnabled")
    public boolean isEnabled;

    @Column(name = "IsDeleted")
    public boolean isDeleted;

    @Column(name = "CreatedBy")
    public String createdBy;

    @Column(name = "CreatedAt")
    public LocalDateTime createdAt;

    @Column(name = "UpdatedBy")
    public String updatedBy;

    @Column(name = "UpdatedAt")
    public LocalDateTime updatedAt;


}
