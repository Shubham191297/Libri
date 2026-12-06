#!/bin/bash
set -e

echo "Importing libri.pgsql into database $POSTGRES_DB..."
psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -f /libri.pgsql
echo "Import done."