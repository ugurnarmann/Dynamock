FROM quay.io/quarkus/ubi-quarkus-mandrel-builder-image:23.1-java21 AS build
COPY --chown=quarkus:quarkus . /code
WORKDIR /code
RUN ./mvnw package -DskipTests

FROM registry.access.redhat.com/ubi8/openjdk-21-runtime:1.20
COPY --from=build /code/target/quarkus-app/ /deployments/
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/deployments/quarkus-run.jar"]