FROM openjdk:21-slim
WORKDIR /app
COPY build/libs/*.jar app.jar

EXPOSE 8080

ENV MYSQL_DATABASE=backend_leo
ENV MYSQL_HOST=red-db
ENV MYSQL_PASSWORD=1234
ENV MYSQL_USER=root

ENTRYPOINT ["java", "-jar", "app.jar"]
