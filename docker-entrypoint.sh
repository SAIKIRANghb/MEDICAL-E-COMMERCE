#!/bin/sh
set -eu

if [ -n "${DATABASE_URL:-}" ] && [ -z "${SPRING_DATASOURCE_URL:-}" ]; then
  db_url="${DATABASE_URL#postgresql://}"
  credentials="${db_url%@*}"
  host_and_database="${db_url#*@}"

  export SPRING_DATASOURCE_URL="jdbc:postgresql://${host_and_database}"
  export SPRING_DATASOURCE_USERNAME="${SPRING_DATASOURCE_USERNAME:-${credentials%%:*}}"
  export SPRING_DATASOURCE_PASSWORD="${SPRING_DATASOURCE_PASSWORD:-${credentials#*:}}"
fi

exec java ${JAVA_OPTS:-} -jar /app/app.jar
