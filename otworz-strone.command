#!/bin/bash
# Otwiera stronę PROJECT.ZS lokalnie
cd "$(dirname "$0")/dist"
python3 -m http.server 8080 &
SERVER_PID=$!
sleep 1
open "http://localhost:8080"
echo "Strona otwarta na http://localhost:8080"
echo "Naciśnij Enter aby zamknąć serwer..."
read
kill $SERVER_PID
