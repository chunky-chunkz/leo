FROM mysql:8.0.33

ENV MYSQL_DATABASE=backend_leo
ENV MYSQL_ROOT_PASSWORD=1234

EXPOSE 3306

COPY ./init.sql /docker-entrypoint-initdb.d/
