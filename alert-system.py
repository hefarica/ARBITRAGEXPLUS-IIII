#!/usr/bin/env python3
import sys
import json
import os
from datetime import datetime

LOG_FILE = "/var/log/manu-alerts.log"

def log_alert(level, message):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    alert = {
        "timestamp": timestamp,
        "level": level.upper(),
        "message": message,
        "source": "MANU.IA-AUTONOMY-OS"
    }
    with open(LOG_FILE, "a") as f:
        f.write(json.dumps(alert) + "\n")
    print(f"[{level.upper()}] {message}")

def main():
    if len(sys.argv) < 3:
        print("Uso: python alert-system.py --type=error|success|warning|deploy-ready --message=\'tu mensaje\'")
        sys.exit(1)

    args = sys.argv[1:]
    if "--type" not in args or "--message" not in args:
        print("Error: Faltan parámetros --type o --message")
        sys.exit(1)

    type_idx = args.index("--type")
    message_idx = args.index("--message")

    alert_type = args[type_idx + 1]
    message = " ".join(args[message_idx + 1:])

    if alert_type == "error":
        log_alert("ERROR", message)
        # 🚨 Visual alert (simulación de escritorio virtual)
        print("🚨 ALERTA CRÍTICA EN ESCRITORIO VIRTUAL:", message)
    elif alert_type == "warning":
        log_alert("WARNING", message)
        print("⚠️ ADVERTENCIA:", message)
    elif alert_type == "success":
        log_alert("SUCCESS", message)
        print("✅ ÉXITO:", message)
    elif alert_type == "deploy-ready":
        log_alert("DEPLOY-READY", message)
        print("🔔 [DEPLOY LISTO] Esperando aprobación de MANU.IA...")
    else:
        log_alert("INFO", message)

if __name__ == "__main__":
    main()

