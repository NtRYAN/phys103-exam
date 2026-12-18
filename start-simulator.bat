@echo off
title PHYS 103 Exam Simulator
cd /d "%~dp0"
echo Starting PHYS 103 Exam Simulator on http://localhost:8103 ...
start "" "http://localhost:8103"
python -m http.server 8103
