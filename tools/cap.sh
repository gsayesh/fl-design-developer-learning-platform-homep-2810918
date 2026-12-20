#!/bin/sh
# usage: tools/cap.sh <args for capture.py>
PYTHONPATH="/home/autopilot/automated-freelancer" exec /home/autopilot/automated-freelancer/.venv/bin/python "$(dirname "$0")/capture.py" "$@"
