#!/usr/bin/env bash
# Prepare and operate only the isolated public Cognirva demo.
set -euo pipefail
umask 077

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
env_file="${1:?usage: compose.sh <absolute demo env file> <check|start|stop>}"
action="${2:?expected check, start, or stop}"

if [[ "$env_file" != /* || ! -f "$env_file" || -L "$env_file" ]]; then
  echo "Supply the absolute path of a regular demo environment file." >&2
  exit 1
fi
case "$action" in check|start|stop) ;; *) echo "Expected check, start, or stop." >&2; exit 1 ;; esac

# Copy only tracked deployment templates. The existing staging .env never enters this project.
scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT
base=72bf856acf597b14db0561c3ff0a68f0e798c074
git -C "$root/upstream/onyx-foss" archive "$base" deployment/docker_compose/docker-compose.yml deployment/data/nginx |
  tar -x -C "$scratch"

# Limit request bodies and avoid writing OAuth callback query strings to nginx logs.
python3 - "$scratch/deployment/data/nginx/app.conf.template" <<'PY'
from pathlib import Path
import sys

path = Path(sys.argv[1])
template = path.read_text()
updates = {
    "client_max_body_size 5G;": "client_max_body_size 256k;",
    "access_log /var/log/nginx/access.log custom_main;": "access_log off;",
    "X-Forwarded-For $proxy_add_x_forwarded_for;": "X-Forwarded-For $http_cf_connecting_ip;",
    "X-Forwarded-Proto $scheme;": "X-Forwarded-Proto https;",
    "X-Forwarded-Port $server_port;": "X-Forwarded-Port 443;",
}
for original, replacement in updates.items():
    if original not in template:
        raise SystemExit("Pinned nginx template changed; update the demo ingress.")
    template = template.replace(original, replacement)
path.write_text(template)
PY

# Keep nginx's bind source stable between starts. Its contents come from the pinned archive.
# Store only public-demo templates in this dedicated, operator-owned runtime directory.
runtime="${COGNIRVA_PUBLIC_DEMO_DIR:-$root/dist/public-demo-runtime}"
mkdir -p "$runtime"
runtime="$(cd "$runtime" && pwd)"
if [[ -e "$runtime/deployment/docker_compose/.env" ]]; then
  echo "Move the .env out of the generated Compose directory and pass its path explicitly." >&2
  exit 1
fi
if ! cmp -s "$scratch/deployment/data/nginx/app.conf.template" "$runtime/deployment/data/nginx/app.conf.template" ||
   ! cmp -s "$scratch/deployment/docker_compose/docker-compose.yml" "$runtime/deployment/docker_compose/docker-compose.yml"; then
  cp -R "$scratch/deployment" "$runtime/"
fi

compose=(docker compose --project-name cognirva-public-demo --profile s3-filestore
  --env-file "$env_file" -f "$runtime/deployment/docker_compose/docker-compose.yml"
  -f "$root/deploy/public-demo/compose.yml")
run_compose() {
  env -u COMPOSE_FILE -u COMPOSE_PROFILES -u COMPOSE_PROJECT_NAME "${compose[@]}" "$@"
}
services=(relational_db opensearch cache object-store inference_model_server indexing_model_server
  api_server background web_server nginx)

if [[ "$action" == stop ]]; then
  run_compose stop "${services[@]}"
  exit
fi

run_compose config --format json > "$scratch/compose.json"
python3 - "$env_file" "$scratch/compose.json" <<'PY'
import json
from pathlib import Path
import re
import sys

def require(condition, message):
    if not condition:
        raise SystemExit(message)

env_file, config_file = map(Path, sys.argv[1:])
require(not env_file.stat().st_mode & 0o077, "Demo env file permissions must be 0600 or stricter.")
config = json.loads(config_file.read_text())
services = config["services"]
require(config["name"] == "cognirva-public-demo", "Unexpected Compose project.")
for name in ("api_server", "background", "web_server", "inference_model_server", "indexing_model_server"):
    require(re.search(r"@sha256:[0-9a-f]{64}$", services[name]["image"]), f"{name} requires a pinned image digest.")
api = services["api_server"]["environment"]
db = services["relational_db"]["environment"]
bucket = services["object-store"]["environment"]
secrets = [api["USER_AUTH_SECRET"], api["ENCRYPTION_KEY_SECRET"], db["POSTGRES_PASSWORD"],
           api["OPENSEARCH_ADMIN_PASSWORD"], bucket["AWS_ACCESS_KEY_ID"], bucket["AWS_SECRET_ACCESS_KEY"]]
require(all(value and len(value) >= 24 for value in secrets) and len(set(secrets)) == len(secrets),
        "Use separate demo secrets of at least 24 characters.")
require(all(not x.get("external") for x in (*config["volumes"].values(), *config["networks"].values())),
        "The demo must use project-local volumes and networks.")
for name in ("api_server", "background", "web_server", "cache", "relational_db", "object-store", "opensearch",
             "inference_model_server", "indexing_model_server"):
    require(not services[name].get("ports"), f"{name} must not publish ports.")
ports = services["nginx"]["ports"]
require(len(ports) == 1 and ports[0].get("host_ip") == "127.0.0.1"
        and str(ports[0]["published"]) == "3210" and ports[0]["target"] == 80,
        "Only demo nginx on 127.0.0.1:3210 may publish a port.")
require(re.fullmatch(r"[1-9][0-9]{0,2}|1000", str(api["COGNIRVA_DEMO_DAILY_MODEL_REQUESTS"])),
        "Set a positive model request quota from 1 to 1000.")
print("Public-demo Compose topology and environment preflight passed.")
PY

if [[ "$action" == start ]]; then
  run_compose up -d --no-build --no-recreate --wait --wait-timeout 900 "${services[@]}"
fi
