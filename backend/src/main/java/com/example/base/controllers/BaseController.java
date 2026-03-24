package com.example.base.controllers;

import jakarta.ws.rs.BadRequestException;
import org.jboss.resteasy.reactive.RestHeader;


public class BaseController {

    @RestHeader("X-User-Email")
    public String userEmail;

    @RestHeader("X-Client-Ip")
    public String clientIp;

    public String getClientIp() {

        if (clientIp == null || clientIp.isEmpty()) {

            throw new BadRequestException("Client ip Is Not Empty");

        }
        return clientIp;

    }

    public String getUserEmail() {

        if (userEmail == null || userEmail.isEmpty()) {

            throw new BadRequestException("User Email Is Not Empty");

        }
        return userEmail;

    }


}
