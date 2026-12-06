FROM postgres:latest

COPY libri.pgsql /libri.pgsql
COPY init-db.sh /docker-entrypoint-initdb.d/init-db.sh

RUN sed -i 's/\r$//' /docker-entrypoint-initdb.d/init-db.sh \
 && chmod +x /docker-entrypoint-initdb.d/init-db.sh