#!/bin/bash
# Dobbeltklik denne fil for at åbne videogalleriet.
# Facebooks videoplugin virker kun når siden hentes via http(s), ikke ved at åbne index.html direkte.
cd "$(dirname "$0")"
python3 -m http.server 8000 &
SERVER_PID=$!
sleep 1
open "http://localhost:8000"
echo "Videogalleriet kører nu på http://localhost:8000"
echo "Luk dette vindue for at stoppe serveren."
wait $SERVER_PID
