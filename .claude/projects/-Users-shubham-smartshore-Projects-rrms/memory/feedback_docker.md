---
name: Docker workflow
description: Always use docker exec -it for installing packages in the dev container, never redirect output from container to host files
type: feedback
---

Use `docker exec -it rrms-dev-1` for installing npm packages — this writes to the mounted volume and updates package.json on the host automatically. Never pipe `docker exec cat` to overwrite host files.

**Why:** The volume mount `.:/app` means changes inside the container to package.json are reflected on the host. Using `docker compose exec` with `cat >` can corrupt files.

**How to apply:** For any npm install, run `docker exec -it rrms-dev-1 npm install <package>`. The host package.json and package-lock.json will be updated via the volume mount.
