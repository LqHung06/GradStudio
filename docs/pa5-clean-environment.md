# Hướng dẫn tái lập môi trường chạy sạch — GradStudio PA#5 (`P5-04`)

Tài liệu này mô tả quy trình dựng, cài đặt, kiểm thử và dọn dẹp môi trường sạch cho **GradStudio** (Express + PostgreSQL 17 + React/Vite) trong phạm vi **P5-04** (`TV1 — Lê Quốc Hưng`). Các lệnh mẫu sử dụng biến môi trường tạm sinh cục bộ, không chứa thông tin xác thực thật và chạy cô lập trong Docker `--internal` để không xung đột với dịch vụ khác trên máy.

> **Trạng thái kiểm chứng.** P5-04 kiểm từng bước trên `aa92db2`. A1 chạy toàn chuỗi trên `6101e69` và **đạt có điều kiện** khi chỉ định subnet trống. Trên máy thử, Docker không tự cấp được subnet ở bước 3. Quick Start nguyên văn chưa được xác nhận chạy thành công từ đầu đến cuối. Xem chi tiết ở Mục 15.

Tham chiếu trong repository: [Project rules](../AGENTS.md) · [Backend](../BACKEND.md) · [Harness](../HARNESS.md) · [API contract](api/README.md)

---

## Quick Start (Tái lập trên môi trường sạch bằng Docker)

Giữ mặc định để Docker tự cấp subnet. Nếu bước 3 báo `all predefined address pools have been fully subnetted`, xem [Docker hết subnet](#docker-hết-subnet) trước khi thử lại.

### Phần A — Thiết lập, kiểm thử, build và smoke tích hợp

Sau khi checkout đúng commit ứng viên, đứng ở thư mục gốc `GradStudio/` và đối chiếu `git rev-parse HEAD` với SHA đã chốt. Lưu khối Bash dưới đây thành script riêng `/tmp/gs-clean-run.sh`. Không dán trực tiếp `set -euo pipefail` vào terminal tương tác vì lỗi có thể làm đóng phiên.

Chạy `TARGET_SHA="$(git rev-parse HEAD)" bash /tmp/gs-clean-run.sh`. Kiểm tra dòng `TARGET_SHA=` in ra phải khớp SHA đầy đủ của ứng viên. Nếu bỏ biến này, script chọn mốc lịch sử `aa92db2`, trước khi có các script format và lint.

Yêu cầu sẵn trên host: `bash` >= 4.4, `git`, Docker Engine đang hoạt động, `tar`, `grep` và GNU coreutils (gồm `mktemp`, `chmod`, `wc`, `sha256sum`, `realpath`); không giả định host cài sẵn Node.js 22 hoặc PostgreSQL.

Thư mục phiên `${WORK_ROOT}` được tách làm hai phần: `${WORK_ROOT}/session-ids.env` (`chmod 600`, nằm **ngoài** mount của container) lưu ID tài nguyên không nhạy cảm để Phần B cleanup dùng lại nếu Phần A lỗi giữa chừng; toàn bộ tệp build/test được gắn vào `${WORK_ROOT}/work` (ánh xạ `/work` trong container):

```sh
#!/usr/bin/env bash
set -euo pipefail

# 1. Xác nhận tham số phiên, Docker daemon và tạo WORK_ROOT bằng mktemp -d
# Chỉ dùng baseline khi người chạy không đặt TARGET_SHA.
candidate="${TARGET_SHA-aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d}"
if [[ ! "$candidate" =~ ^[0-9a-fA-F]{4,40}$ ]] ||
   ! TARGET_SHA="$(git rev-parse --verify --quiet --end-of-options "${candidate}^{commit}")"; then
  echo "TARGET_SHA phải là SHA của một commit có trong repo local, đầy đủ hoặc rút gọn duy nhất." >&2
  exit 1
fi
echo "TARGET_SHA=${TARGET_SHA}"
if ! docker info >/dev/null; then
  echo "Docker daemon không khả dụng" >&2
  exit 1
fi

WORK_ROOT="$(mktemp -d /tmp/gs-clean.XXXXXX)"
chmod 700 "${WORK_ROOT}"
if [ "${#WORK_ROOT}" -ne 20 ] || [[ ! "${WORK_ROOT}" =~ ^/tmp/gs-clean\.[A-Za-z0-9]{6}$ ]] || [ -L "${WORK_ROOT}" ] || [ ! -d "${WORK_ROOT}" ] || [ ! -O "${WORK_ROOT}" ]; then
  echo "Đường dẫn hoặc quyền sở hữu WORK_ROOT không hợp lệ: ${WORK_ROOT}" >&2
  exit 1
fi

RUN_SUFFIX="${WORK_ROOT#/tmp/gs-clean.}"
RUN_ID="gs-clean-${RUN_SUFFIX}"
PG_CONTAINER="${RUN_ID}-pg"
PG_VOL="${RUN_ID}-pgdata"
MAILPIT_CONTAINER="${RUN_ID}-mailpit"
NET_INTERNAL="${RUN_ID}-net"
NET_EGRESS="${RUN_ID}-egress"
PG_TMP_USER="gradstudio"
TEST_DB_NAME="gs_test"
DEMO_DB_NAME="gs_demo"
SESSION_META="${WORK_ROOT}/session-ids.env"

for required_var in "${RUN_ID}" "${PG_CONTAINER}" "${MAILPIT_CONTAINER}" "${NET_INTERNAL}" "${NET_EGRESS}"; do
  if [ -z "${required_var}" ]; then
    echo "Biến phiên bắt buộc bị trống" >&2
    exit 1
  fi
done

# Lưu metadata ID phiên ngoài vùng mount /work của container (không chứa mật khẩu/secret)
cat > "${SESSION_META}" <<EOF
RUN_ID=${RUN_ID}
WORK_ROOT=${WORK_ROOT}
PG_CONTAINER=${PG_CONTAINER}
MAILPIT_CONTAINER=${MAILPIT_CONTAINER}
NET_INTERNAL=${NET_INTERNAL}
NET_EGRESS=${NET_EGRESS}
EOF
chmod 600 "${SESSION_META}"
echo "SESSION_WORK_ROOT=${WORK_ROOT}"
echo "SESSION_META=${SESSION_META}"

PG_TMP_PASS="$(docker run --rm --label "gradstudio.session=${RUN_ID}" node:22-slim node -e "console.log(require('node:crypto').randomBytes(16).toString('hex'))")"
TEMP_JWT_SECRET="$(docker run --rm --label "gradstudio.session=${RUN_ID}" node:22-slim node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))")"
if [ -z "${PG_TMP_PASS}" ] || [ -z "${TEMP_JWT_SECRET}" ]; then
  echo "Không sinh được PG_TMP_PASS hoặc TEMP_JWT_SECRET tạm" >&2
  exit 1
fi

# 2. Export mã nguồn sạch từ SHA xác định vào ${WORK_ROOT}/work (tách biệt với session-ids.env)
mkdir -p "${WORK_ROOT}/work/app" "${WORK_ROOT}/work/uploads" "${WORK_ROOT}/work/npm-home"
git archive --format=tar "${TARGET_SHA}" | tar -x -C "${WORK_ROOT}/work/app"

# 3. Tạo mạng Docker nội bộ (--internal) và mạng egress tạm có gắn nhãn phiên
docker network create --internal --label "gradstudio.session=${RUN_ID}" "${NET_INTERNAL}"
docker network create --label "gradstudio.session=${RUN_ID}" "${NET_EGRESS}"

# 4. Khởi động PostgreSQL 17 (alias: pg, không mở cổng 5432 ra host) và chờ TCP readiness tối đa 30s
# Docker có thể dùng lại volume cùng tên. Từ chối nếu tên đã tồn tại.
existing_volumes="$(docker volume ls --format '{{.Name}}')"
if grep -Fxq -- "${PG_VOL}" <<< "${existing_volumes}"; then
  echo "Volume đã tồn tại: ${PG_VOL}. Dừng để kiểm tra phiên." >&2
  exit 1
else
  rc=$?
  if [ "$rc" -ne 1 ]; then exit "$rc"; fi
fi
docker volume create --label "gradstudio.session=${RUN_ID}" "${PG_VOL}"
if [ "$(docker volume inspect --format '{{index .Labels "gradstudio.session"}}' "${PG_VOL}")" != "${RUN_ID}" ]; then
  echo "Không xác nhận được nhãn volume ${PG_VOL}" >&2
  exit 1
fi
docker run -d --name "${PG_CONTAINER}" \
  --mount "type=volume,src=${PG_VOL},dst=/var/lib/postgresql/data" --label "gradstudio.session=${RUN_ID}" \
  --network "${NET_INTERNAL}" --network-alias pg \
  -e POSTGRES_USER="${PG_TMP_USER}" -e POSTGRES_PASSWORD="${PG_TMP_PASS}" -e POSTGRES_DB=postgres \
  postgres:17

PG_READY=0
for i in $(seq 1 60); do
  if docker exec "${PG_CONTAINER}" pg_isready -h 127.0.0.1 -p 5432 -U "${PG_TMP_USER}" -d postgres >/dev/null 2>&1; then
    PG_READY=1
    break
  fi
  sleep 0.5
done
if [ "${PG_READY}" -ne 1 ]; then
  echo "PostgreSQL không sẵn sàng qua TCP 127.0.0.1:5432 sau 30s" >&2
  exit 1
fi

docker exec "${PG_CONTAINER}" psql -U "${PG_TMP_USER}" -d postgres -v ON_ERROR_STOP=1 \
  -c "CREATE DATABASE ${TEST_DB_NAME};" -c "CREATE DATABASE ${DEMO_DB_NAME};"

# 5-6. Cài dependencies theo lockfile với UID/GID host, sau đó gỡ mạng egress ngay
docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_EGRESS}" --user "$(id -u):$(id -g)" \
  -e HOME=/work/npm-home -v "${WORK_ROOT}/work:/work" -w /work/app node:22-slim \
  bash -c 'set -euo pipefail; npm --prefix server ci --ignore-scripts; npm --prefix client ci'
docker network rm "${NET_EGRESS}"

# 7. Kiểm tra esbuild offline, chạy HTTP test suite trên gs_test và build React (cả 3 chạy offline)
docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_INTERNAL}" --user "$(id -u):$(id -g)" \
  -e HOME=/work/npm-home -e npm_config_offline=true -e npm_config_update_notifier=false \
  -e DATABASE_URL="postgresql://${PG_TMP_USER}:${PG_TMP_PASS}@pg:5432/${TEST_DB_NAME}" \
  -v "${WORK_ROOT}/work:/work" -w /work/app node:22-slim \
  bash -c 'set -euo pipefail; /work/app/client/node_modules/.bin/esbuild --version; npm --prefix server test'

docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_INTERNAL}" --user "$(id -u):$(id -g)" \
  -e HOME=/work/npm-home -e npm_config_offline=true -e npm_config_update_notifier=false \
  -v "${WORK_ROOT}/work:/work" -w /work/app node:22-slim \
  npm --prefix client run build

# 8. Seed gs_demo hai lần liên tiếp kiểm tra idempotency
docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_INTERNAL}" --user "$(id -u):$(id -g)" \
  -e HOME=/work/npm-home -e npm_config_offline=true -e npm_config_update_notifier=false \
  -e DATABASE_URL="postgresql://${PG_TMP_USER}:${PG_TMP_PASS}@pg:5432/${DEMO_DB_NAME}" \
  -e UPLOAD_DIR=/work/uploads -e APP_NOW="" \
  -v "${WORK_ROOT}/work:/work" -w /work/app node:22-slim \
  bash -c 'set -euo pipefail; npm --prefix server run seed; npm --prefix server run seed'

# 9. Smoke tích hợp: chạy chung Express (:3001) và Vite preview (:4173 --strictPort) với timeout hữu hạn
docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_INTERNAL}" --user "$(id -u):$(id -g)" \
  -e PG_TMP_USER="${PG_TMP_USER}" -e PG_TMP_PASS="${PG_TMP_PASS}" \
  -e DEMO_DB_NAME="${DEMO_DB_NAME}" -e TEMP_JWT_SECRET="${TEMP_JWT_SECRET}" \
  -v "${WORK_ROOT}/work:/work" -w /work/app node:22-slim \
  bash -c '
    set -u
    EXPRESS_PID=""
    VITE_PID=""
    stop_procs() {
      if [ -n "${VITE_PID}" ]; then
        kill -TERM "${VITE_PID}" 2>/dev/null
      fi
      if [ -n "${EXPRESS_PID}" ]; then
        kill -TERM "${EXPRESS_PID}" 2>/dev/null
      fi
      wait 2>/dev/null
    }
    trap stop_procs EXIT

    env -i PATH="$PATH" HOME=/work/npm-home npm_config_offline=true npm_config_update_notifier=false \
      PORT=3001 DATABASE_URL="postgresql://${PG_TMP_USER}:${PG_TMP_PASS}@pg:5432/${DEMO_DB_NAME}" \
      JWT_SECRET="${TEMP_JWT_SECRET}" UPLOAD_DIR=/work/uploads APP_NOW="" \
      npm --prefix server start > /work/express-smoke.log 2>&1 &
    EXPRESS_PID=$!

    env -i PATH="$PATH" HOME=/work/npm-home npm_config_offline=true npm_config_update_notifier=false \
      npm --prefix client run preview -- --port 4173 --strictPort --host 127.0.0.1 \
      > /work/vite-smoke.log 2>&1 &
    VITE_PID=$!

    node -e '\''
      const fs = require("node:fs");
      async function waitReady(url, label) {
        const deadline = Date.now() + 30000;
        while (Date.now() < deadline) {
          try {
            const res = await fetch(url, { signal: AbortSignal.timeout(2000) });
            if (res.status === 200) return;
          } catch {}
          await new Promise(r => setTimeout(r, 300));
        }
        throw new Error(label + " readiness timeout after 30s");
      }
      (async () => {
        await waitReady("http://127.0.0.1:3001/api/services", "Express");
        await waitReady("http://127.0.0.1:4173/", "Vite preview");
        const rDirect = await fetch("http://127.0.0.1:3001/api/services", { signal: AbortSignal.timeout(5000) });
        const rProxy = await fetch("http://127.0.0.1:4173/api/services", { signal: AbortSignal.timeout(5000) });
        const rHtml = await fetch("http://127.0.0.1:4173/", { signal: AbortSignal.timeout(5000) });
        if (rDirect.status !== 200 || rProxy.status !== 200 || rHtml.status !== 200) {
          throw new Error(`HTTP status error: direct=${rDirect.status}, proxy=${rProxy.status}, html=${rHtml.status}`);
        }
        const directJson = await rDirect.json();
        const proxyJson = await rProxy.json();
        const html = await rHtml.text();
        const distHtml = fs.readFileSync("/work/app/client/dist/index.html", "utf8");
        if (!Array.isArray(directJson.services) || directJson.services.length === 0) {
          throw new Error("Invalid services payload from Express");
        }
        if (JSON.stringify(directJson) !== JSON.stringify(proxyJson)) {
          throw new Error("Proxy JSON payload differs from direct Express");
        }
        if (html !== distHtml) {
          throw new Error("Vite preview HTML differs from client/dist/index.html");
        }
        console.log("SMOKE_OK services=" + directJson.services.length);
      })().catch(e => { console.error(e); process.exit(1); });
    '\''
  '

# 10 (tùy chọn). Chèn các bước Mục 12 tại đây trước khi chạy Phần A.
```

**Nếu kiểm tra Mailpit**, chuẩn bị bước 10 theo Mục 12 ngay trong file Phần A trước khi chạy. Khi script kết thúc, shell cha không giữ các biến phiên. Luôn chạy Phần B riêng bằng đường dẫn `SESSION_WORK_ROOT` đã in, kể cả khi Phần A lỗi.

### Phần B — Cleanup tách biệt (xử lý cả ca thành công và lỗi giữa chừng)

Chạy bằng **file script Bash độc lập** (ví dụ lưu ra `/tmp/gs-clean-cleanup.sh` và chạy `bash /tmp/gs-clean-cleanup.sh /tmp/gs-clean.XXXXXX` theo `SESSION_WORK_ROOT` đã in ở Phần A Bước 1; có thể chạy trực tiếp từ shell khác khi Phần A dừng giữa chừng). Script đọc `session-ids.env` bằng parser kiểm tra khóa/định dạng theo danh sách cho phép (**tuyệt đối không** dùng `source`, `.` hay `eval`), chỉ xóa khi nhãn `gradstudio.session` khớp phiên, sao lưu `.log` + kiểm `sha256sum` trước khi xóa, phân biệt tài nguyên không tồn tại với lỗi Docker daemon, giữ nguyên metadata nếu dọn Docker thất bại, không dùng `|| true` và không dùng `docker * prune`:

```sh
#!/usr/bin/env bash
set -euo pipefail

# 1. Xác minh đường dẫn, non-symlink, quyền sở hữu WORK_ROOT và tình trạng Docker daemon
INPUT_WORK_ROOT="${1:-${WORK_ROOT:-}}"
if [ -z "${INPUT_WORK_ROOT}" ]; then
  echo "Thiếu WORK_ROOT (truyền đối số \$1 hoặc đặt biến WORK_ROOT=/tmp/gs-clean.XXXXXX)" >&2
  exit 1
fi
if [ "${#INPUT_WORK_ROOT}" -ne 20 ] || [[ ! "${INPUT_WORK_ROOT}" =~ ^/tmp/gs-clean\.[A-Za-z0-9]{6}$ ]] || [ -L "${INPUT_WORK_ROOT}" ] || [ ! -d "${INPUT_WORK_ROOT}" ] || [ ! -O "${INPUT_WORK_ROOT}" ]; then
  echo "Từ chối WORK_ROOT không hợp lệ, là symlink, không tồn tại hoặc không thuộc UID hiện tại: ${INPUT_WORK_ROOT}" >&2
  exit 1
fi
WORK_ROOT="${INPUT_WORK_ROOT}"

if ! docker info >/dev/null; then
  echo "Docker daemon không khả dụng; giữ nguyên ${WORK_ROOT} và session-ids.env để dọn sau" >&2
  exit 1
fi

# 2. Đọc metadata an toàn theo danh sách khóa cho phép (không dùng source, '.' hoặc eval)
SESSION_META="${WORK_ROOT}/session-ids.env"
if [ -L "${SESSION_META}" ] || [ ! -f "${SESSION_META}" ] || [ ! -O "${SESSION_META}" ]; then
  echo "Metadata không tồn tại, là symlink hoặc không thuộc UID hiện tại: ${SESSION_META}" >&2
  exit 1
fi

EXPECTED_SUFFIX="${WORK_ROOT#/tmp/gs-clean.}"
EXPECTED_RUN_ID="gs-clean-${EXPECTED_SUFFIX}"
RUN_ID=""
META_WORK_ROOT=""
PG_CONTAINER=""
MAILPIT_CONTAINER=""
NET_INTERNAL=""
NET_EGRESS=""

while IFS= read -r line || [ -n "${line}" ]; do
  if [ -z "${line}" ]; then
    continue
  fi
  case "${line}" in
    *=*)
      key="${line%%=*}"
      val="${line#*=}"
      ;;
    *)
      echo "Dòng metadata sai cú pháp trong ${SESSION_META}" >&2
      exit 1
      ;;
  esac
  case "${key}" in
    RUN_ID)
      if [[ ! "${val}" =~ ^gs-clean-[A-Za-z0-9]{6}$ ]]; then echo "RUN_ID không hợp lệ" >&2; exit 1; fi
      RUN_ID="${val}"
      ;;
    WORK_ROOT)
      if [ "${val}" != "${WORK_ROOT}" ]; then echo "WORK_ROOT trong metadata không khớp ${WORK_ROOT}" >&2; exit 1; fi
      META_WORK_ROOT="${val}"
      ;;
    PG_CONTAINER)
      if [[ ! "${val}" =~ ^gs-clean-[A-Za-z0-9]{6}-pg$ ]]; then echo "PG_CONTAINER không hợp lệ" >&2; exit 1; fi
      PG_CONTAINER="${val}"
      ;;
    MAILPIT_CONTAINER)
      if [[ ! "${val}" =~ ^gs-clean-[A-Za-z0-9]{6}-mailpit$ ]]; then echo "MAILPIT_CONTAINER không hợp lệ" >&2; exit 1; fi
      MAILPIT_CONTAINER="${val}"
      ;;
    NET_INTERNAL)
      if [[ ! "${val}" =~ ^gs-clean-[A-Za-z0-9]{6}-net$ ]]; then echo "NET_INTERNAL không hợp lệ" >&2; exit 1; fi
      NET_INTERNAL="${val}"
      ;;
    NET_EGRESS)
      if [[ ! "${val}" =~ ^gs-clean-[A-Za-z0-9]{6}-egress$ ]]; then echo "NET_EGRESS không hợp lệ" >&2; exit 1; fi
      NET_EGRESS="${val}"
      ;;
    *)
      echo "Khóa metadata không được phép: ${key}" >&2
      exit 1
      ;;
  esac
done < "${SESSION_META}"

if [ "${RUN_ID}" != "${EXPECTED_RUN_ID}" ] || [ "${META_WORK_ROOT}" != "${WORK_ROOT}" ] || \
   [ "${PG_CONTAINER}" != "${RUN_ID}-pg" ] || [ "${MAILPIT_CONTAINER}" != "${RUN_ID}-mailpit" ] || \
   [ "${NET_INTERNAL}" != "${RUN_ID}-net" ] || [ "${NET_EGRESS}" != "${RUN_ID}-egress" ]; then
  echo "Metadata không đầy đủ hoặc không khớp phiên ${EXPECTED_RUN_ID}; giữ nguyên ${SESSION_META}" >&2
  exit 1
fi

# 3. Bảo toàn các tệp *.log trong ${WORK_ROOT}/work (nếu có) trước khi xóa bất kỳ tài nguyên nào
WORK_SUBDIR="${WORK_ROOT}/work"
if [ -d "${WORK_SUBDIR}" ] && [ ! -L "${WORK_SUBDIR}" ] && [ -O "${WORK_SUBDIR}" ]; then
  shopt -s nullglob
  LOG_CANDIDATES=("${WORK_SUBDIR}"/*.log)
  shopt -u nullglob
  LOG_FILES=()
  for lf in "${LOG_CANDIDATES[@]}"; do
    if [ -f "${lf}" ] && [ ! -L "${lf}" ] && [ -O "${lf}" ]; then
      LOG_FILES+=("${lf}")
    fi
  done
  if [ "${#LOG_FILES[@]}" -gt 0 ]; then
    LOG_BACKUP_DIR="${PRESERVE_LOG_DIR:-/tmp/${RUN_ID}-logs}"
    if [ -L "${LOG_BACKUP_DIR}" ]; then
      echo "Từ chối thư mục lưu log là symlink: ${LOG_BACKUP_DIR}" >&2
      exit 1
    fi
    # Kiểm tra cả thư mục cha là symlink và đích chưa tồn tại trước khi tạo.
    WORK_REAL="$(realpath -e -- "$WORK_ROOT")"
    LOG_BACKUP_DIR="$(realpath -m -- "$LOG_BACKUP_DIR")"
    case "$LOG_BACKUP_DIR" in
      "$WORK_REAL"|"$WORK_REAL"/*)
        echo "PRESERVE_LOG_DIR phải nằm ngoài WORK_ROOT. Giữ lại $SESSION_META" >&2
        exit 1 ;;
    esac
    mkdir -p -- "$LOG_BACKUP_DIR"
    LOG_REAL="$(realpath -e -- "$LOG_BACKUP_DIR")"
    if [ "$LOG_REAL" != "$LOG_BACKUP_DIR" ]; then
      echo "Đường dẫn lưu log đã thay đổi. Giữ lại $SESSION_META" >&2
      exit 1
    fi
    if [ ! -d "${LOG_BACKUP_DIR}" ] || [ ! -O "${LOG_BACKUP_DIR}" ]; then
      echo "Không xác minh được thư mục lưu log: ${LOG_BACKUP_DIR}" >&2
      exit 1
    fi
    chmod 700 -- "$LOG_BACKUP_DIR"
    cp -p -- "${LOG_FILES[@]}" "${LOG_BACKUP_DIR}/"
    (
      cd "${LOG_BACKUP_DIR}"
      sha256sum -- *.log > SHA256SUMS.precleanup
      sha256sum -c SHA256SUMS.precleanup
    )
    echo "LOGS_PRESERVED=${LOG_BACKUP_DIR}"
  fi
fi

# 4. Tên volume được suy ra từ RUN_ID đã xác thực, độc lập với container PG.
PG_VOL="${RUN_ID}-pgdata"
check_owned() {
  local kind="$1" name="$2" fmt='{{index .Labels "gradstudio.session"}}'
  local names out rc
  # Chỉ coi là vắng mặt khi liệt kê thành công và không có tên khớp.
  case "$kind" in
    container)
      names="$(docker container ls -a --format '{{.Names}}')" || return 1
      fmt='{{index .Config.Labels "gradstudio.session"}}' ;;
    network|volume)
      names="$(docker "$kind" ls --format '{{.Name}}')" || return 1 ;;
    *) return 1 ;;
  esac
  if grep -Fxq -- "$name" <<< "$names"; then
    if out="$(docker "$kind" inspect --format "$fmt" "$name")"; then
      if [ "$out" = "$RUN_ID" ]; then return 0; fi
      echo "Từ chối xóa $kind $name vì nhãn phiên không khớp" >&2
    else
      rc=$?
      echo "Docker inspect $kind $name thất bại (rc=$rc)" >&2
    fi
    return 1
  else
    rc=$?
    if [ "$rc" -eq 1 ]; then return 10; fi
    return 1
  fi
}

# 5. Có thể chạy lại sau khi bất kỳ lệnh xóa nào bị gián đoạn.
remove_owned() {
  local kind="$1" name="$2" rc users
  if check_owned "$kind" "$name"; then
    case "$kind" in
      container) docker container rm -f "$name" ;;
      volume)
        users="$(docker ps -a --filter "volume=$name" -q)"
        if [ -n "$users" ]; then
          echo "Volume $name vẫn được container tham chiếu" >&2
          exit 1
        fi
        docker volume rm "$name" ;;
      network) docker network rm "$name" ;;
    esac
  else
    rc=$?
    if [ "$rc" -ne 10 ]; then exit 1; fi
  fi
}
remove_owned container "$MAILPIT_CONTAINER"
remove_owned container "$PG_CONTAINER"
remove_owned volume "$PG_VOL"
remove_owned network "$NET_EGRESS"
remove_owned network "$NET_INTERNAL"

# 6. Mọi lỗi Docker trước khi xóa WORK_ROOT đều giữ lại metadata.
for kind in container network volume; do
  opts=(--filter "label=gradstudio.session=$RUN_ID" -q)
  if [ "$kind" = container ]; then opts+=(-a); fi
  remaining="$(docker "$kind" ls "${opts[@]}")"
  if [ -n "$remaining" ]; then
    echo "Còn $kind thuộc phiên $RUN_ID. Giữ lại $SESSION_META" >&2
    exit 1
  fi
done

rm -rf "${WORK_ROOT}"
if [ -e "${WORK_ROOT}" ]; then
  echo "Còn thư mục tạm chưa xóa: ${WORK_ROOT}" >&2
  exit 1
fi
echo "CLEANUP_OK RUN_ID=${RUN_ID}"
```

### Docker hết subnet

Lỗi trên có nghĩa là Docker không tìm được dải địa chỉ trống trong các pool tự cấp. Chỉ áp dụng các bước sau khi gặp đúng lỗi này.

1. Chạy **Phần B** với đường dẫn `SESSION_WORK_ROOT` của phiên lỗi, kể cả khi mới tạo được một mạng. Chờ `CLEANUP_OK`. Nếu cleanup lỗi, giữ metadata và xem Mục 14. Không chạy `docker network prune`, xóa mạng khác hay sửa cấu hình daemon.
2. Kiểm tra các subnet Docker đang dùng và bảng định tuyến trên máy chạy Docker Engine. Trên Linux, chạy các lệnh chỉ đọc sau khi đã kết nối VPN cần dùng.

   ```sh
   docker network ls
   docker network ls -q | xargs -r docker network inspect \
     --format '{{.Name}} {{range .IPAM.Config}}{{.Subnet}} {{end}}'
   ip -4 route show table all
   ```

3. Chọn hai dải IPv4 riêng (ví dụ hai mạng `/28` trong `10.0.0.0/8`). Chúng phải tách biệt và không chồng lấn với subnet Docker hoặc tuyến LAN/VPN, kể cả tuyến rộng hơn bao trùm dải định chọn. Bỏ qua tuyến mặc định khi so sánh. Nếu chưa xác nhận được hai dải trống, hãy dừng. Không sao chép subnet của A1.
4. Trong **bản sao script Phần A**, chỉ thay hai lệnh tạo mạng ở bước 3 bằng đoạn dưới. Khi chạy lại từ bước 1 trong terminal, nhập hai dải đã kiểm tra theo dạng CIDR. Giữ cùng `TARGET_SHA` và để script tạo phiên mới.

   ```sh
   read -r -p 'CIDR cho mạng nội bộ: ' SUBNET_INTERNAL
   read -r -p 'CIDR cho mạng tải gói: ' SUBNET_EGRESS
   docker network create --internal --subnet "${SUBNET_INTERNAL:?Thiếu CIDR nội bộ}" \
     --label "gradstudio.session=${RUN_ID}" "${NET_INTERNAL}"
   docker network create --subnet "${SUBNET_EGRESS:?Thiếu CIDR tải gói}" \
     --label "gradstudio.session=${RUN_ID}" "${NET_EGRESS}"
   ```

5. Giữ bước gỡ `NET_EGRESS` ngay sau `npm ci`. Khi Phần A kết thúc hoặc gặp lỗi, chạy Phần B với `SESSION_WORK_ROOT` **mới**.

---

## 1. Scope và baseline

- **Mục tiêu `P5-04`:** Chốt quy trình tái lập môi trường chạy sạch (Node.js 22, PostgreSQL 17, hai package `server/` và `client/`, ma trận biến môi trường, DB test/demo tách biệt và smoke Express/Vite) để TV2 chạy lại tại `P5-06` & `P5-13` và TV3 đối chiếu tại `P5-04 review` & `P5-12`.
- **SHA lịch sử đã kiểm chứng:** `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d` (thực hiện ngày `17/12/2026`, UTC+7).
- **Phân biệt SHA:**
  - `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d` là SHA mã nguồn được đo kiểm tại `P5-04`.
  - Nếu bỏ qua `TARGET_SHA`, Phần A dùng baseline trên. Để kiểm tra commit ứng viên, chạy `TARGET_SHA="$(git rev-parse HEAD)" bash /tmp/gs-clean-run.sh` sau khi checkout đúng ứng viên. Đối chiếu dòng `TARGET_SHA=` in SHA đầy đủ trước khi export. Giá trị rỗng, mơ hồ hoặc không trỏ tới commit sẽ làm script dừng.
  - Lượt chốt nộp cuối tại `P5-17` bắt buộc chạy lại toàn bộ gates trên checkout sạch của tag `final`, không thay bằng kết quả `P5-04`.
- **Phạm vi đã kiểm chứng ở `P5-04`:** Cài từ lockfile, HTTP tests (`server/test/`), production build (`client/`), seed idempotency x2, Express + Vite preview proxy (`GET /`, `GET /api/services`), luồng Admin đổi lịch `GS-1021` + tính `expectedSendAt` + Mailpit 3 mốc `APP_NOW`, cleanup có kiểm kê.
- **Ngoài phạm vi `P5-04`:** Formatter/linter (`P5-05`), đồng bộ GitHub Actions CI (`P5-07`), VNPAY Sandbox thật với `marking.env`, browser E2E đầy đủ.

---

## 2. Prerequisites

### Phân biệt yêu cầu ứng dụng và phương án triển khai

| Thành phần | Yêu cầu của ứng dụng / rubric | Phiên bản & cấu hình đã kiểm chứng tại `aa92db2` | Ghi chú |
|---|---|---|---|
| **Node.js** | `>= 22` (`server/package.json` `engines.node`) | **`v22.23.5`** trong `node:22-slim` (image ID `be979e5523c7`) | Không dùng Node 20 mặc định trên host |
| **npm** | Tương thích `lockfileVersion: 3` | **`10.9.9`** | — |
| **PostgreSQL** | **PostgreSQL 17** | **`PostgreSQL 17.12`** trong `postgres:17` (image ID `97fb53376be3`) | Thuần PostgreSQL chuẩn, không cần extension ngoài |
| **Vite** | Theo `client/package-lock.json` | **`7.3.7`** (kèm `esbuild 0.28.2`) | — |
| **Docker** | Không phải yêu cầu bắt buộc của môn học; là **phương án cô lập nhóm chọn** | Docker Engine `29.1.3` | Tránh xung đột Node/PG trên host |
| **Mailpit** | Tùy chọn cho smoke SMTP R9 nội bộ | `axllent/mailpit:latest` (`sha256:aef2aacc11f0...`) | Không cần khi chỉ chạy `npm test` (test tự dùng mock TCP) |

### Lưu ý tránh xung đột môi trường host
- **Node 20 & NVM:** Máy phát triển có thể đặt `/usr/bin/node` (`v20.20.2`) không đạt `engines.node >= 22`, hoặc `$HOME/.npmrc` có cấu hình `prefix=...` gây lỗi `nvm exec 22` (`exit 127`). Chạy trong `node:22-slim` với `HOME=/work/npm-home` không phụ thuộc Node trên host và không đụng `~/.npmrc`.
- **Xung đột cổng host:** Các cổng `5432`, `1025`, `8025` thường bị container PostgreSQL/Mailpit của dự án khác chiếm dụng. Phương án dùng mạng Docker `--internal` với DNS alias `pg`, `mailpit` không publish cổng ra host.
- **Tag Docker trôi theo thời gian:** Tag `node:22-slim`, `postgres:17`, `axllent/mailpit:latest` có thể thay đổi bản vá theo thời điểm pull; bảng trên ghi nhận image ID thực tế tại lần kiểm `17/12/2026`.

---

## 3. Fresh copy và dependency installation *(Nhóm Setup)*

1. **Xuất mã nguồn sạch cho kiểm thử tạm:** Dùng `git archive` từ `TARGET_SHA` vào `${WORK_ROOT}/work/app` bên trong thư mục tạo bằng `mktemp -d` (`chmod 700`) để thư mục thử nghiệm không dính `node_modules/`, `client/dist/`, `server/.env`, `marking.env` hay file chưa tracked trên host, đồng thời giữ `session-ids.env` ở `${WORK_ROOT}/session-ids.env` (ngoài vùng `/work` mà container được mount):
   ```sh
   WORK_ROOT="$(mktemp -d /tmp/gs-clean.XXXXXX)"
   chmod 700 "${WORK_ROOT}"
   mkdir -p "${WORK_ROOT}/work/app" "${WORK_ROOT}/work/uploads" "${WORK_ROOT}/work/npm-home"
   git archive --format=tar "${TARGET_SHA}" | tar -x -C "${WORK_ROOT}/work/app"
   ```
   > **Cảnh báo đóng gói:** `git archive` phù hợp cho diễn tập/kiểm thử sạch tạm thời, nhưng **KHÔNG dùng để tạo file ZIP nộp PA5**, vì `git archive` loại bỏ thư mục ẩn `.git/` (bắt buộc phải có trong ZIP theo rubric PA5).
2. **Đặt cache npm riêng (`HOME=/work/npm-home`)** và chạy hai lệnh cài theo đúng lockfile bên trong `node:22-slim` (có mạng ngoài tạm ở bước cài):
   ```sh
   npm --prefix server ci --ignore-scripts
   npm --prefix client ci
   ```
   - **Vì sao `server/` dùng `--ignore-scripts`:** Theo `server/package-lock.json` (`103` gói), `0` gói có `hasInstallScript` và `0` gói phụ thuộc OS/CPU; dùng `--ignore-scripts` khớp chế độ an toàn khi chấm bài.
   - **Vì sao `client/` không gắn `--ignore-scripts`:** Theo `client/package-lock.json` (`132` gói), `esbuild` (`0.28.2`) và `fsevents` (`2.3.3`) gắn `hasInstallScript`; cài chuẩn theo lockfile giúp binary `esbuild` sẵn sàng cho `vite build`.
3. **Ngắt hoàn toàn quyền truy cập Internet sau khi cài xong** (`docker network rm "${NET_EGRESS}"`) và kiểm tra offline `esbuild`:
   ```sh
   /work/app/client/node_modules/.bin/esbuild --version
   ```
   - **Nếu thiếu dependency khi offline:** Kiểm tra `npm ci` có dừng lỗi giữa chừng ở bước còn mạng hoặc kiểm tra lại `HOME=/work/npm-home` xem `node_modules` đã cài đúng trong `/work/app/{server,client}/node_modules` chưa.
4. **Cảnh báo vulnerability đã quan sát:** Tại lockfile nền `aa92db2`, `npm --prefix server ci --ignore-scripts` báo **`2 high severity vulnerabilities`** và `npm --prefix client ci` báo **`1 critical severity vulnerability`**. Trong `P5-04`, **không** chạy `npm audit fix` và **không** tự nâng lockfile; các cảnh báo này được giữ nguyên trạng để nhóm đánh giá riêng trước khi khóa bản nộp.

---

## 4. Environment variables

Chỉ [server/src/config.mjs](../server/src/config.mjs) đọc `process.env` (tự gọi `process.loadEnvFile` cho `.env` theo `cwd` nếu tồn tại). Thư mục `client/` không đọc `process.env` hay `import.meta.env`.

> **Quan trọng:** Mã nguồn và toàn bộ `server/test/support/` chỉ đọc **`DATABASE_URL`**, hoàn toàn **không sử dụng `TEST_DATABASE_URL`**. Không tạo `server/.env` cố định trong thư mục thử nghiệm trỏ vào DB demo nếu cùng thư mục đó sẽ chạy `npm test`, tránh `npm test` tạo/xóa schema trên nhầm DB; luôn truyền tường minh `DATABASE_URL` theo từng lệnh.

### Ma trận 17 biến trong `server/.env.example`

Ở bản PA#5 này, cả 17 dòng `KEY=` đều trống. Bảng dưới mô tả cách cấp biến khi chạy. Phần A tự tạo khóa JWT tạm và truyền `DATABASE_URL` riêng cho từng DB. Nếu chạy trực tiếp, xem [cách tạo khóa và chọn DB](../BACKEND.md#2-how-to-run-it). Chỉ bật SMTP cho Mailpit nội bộ và chỉ cấp biến thanh toán khi thử VNPAY Sandbox. Không đưa tệp môi trường thật vào Git hay ZIP.

| Variable | Purpose | Test (`npm test`) | Demo (`seed`/`start`/`reminders`) | Required / Optional | Cấu hình khi chạy |
|---|---|---|---|---|---|
| `PORT` | Cổng HTTP Express | Không cần | `3001` cho proxy | Optional (fallback `3001`) | `3001` (khớp proxy Vite) |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL 17 duy nhất | **Bắt buộc** (`.../gs_test`) | **Bắt buộc** (`.../gs_demo`) | **Required** | Dùng user/pass tạm theo phiên (`PG_TMP_USER`, `PG_TMP_PASS`) |
| `JWT_SECRET` | Khóa ký & xác minh JWT | Test tự sinh; S2 kiểm nhánh thiếu | **Bắt buộc** khi `start.mjs` chạy | **Required** (`start`) | Sinh ngẫu nhiên ≥ 32 byte cục bộ, không lưu file Git |
| `APP_NOW` | Đồng hồ nghiệp vụ giả lập (`ISO +07:00`) | Test tự truyền trong từng ca | Trống ở `start`; truyền theo tiến trình cho 3 mốc `reminders` | Optional | Để trống mặc định; chỉ truyền tạm khi test R9 |
| `UPLOAD_DIR` | Thư mục lưu PNG preview | Test tự tạo `os.tmpdir()` | Nên tách ngoài `server/src/` (`/work/uploads`) | Optional (mặc định `./uploads`) | `/work/uploads` (ngoài repo) |
| `SMTP_HOST` | Host SMTP gửi nhắc lịch | Test tự mở mock TCP `127.0.0.1` | `mailpit` (nếu chạy Mailpit nội bộ) | Optional (fallback `127.0.0.1`) | `mailpit` (alias mạng nội bộ Docker) |
| `SMTP_PORT` | Cổng SMTP | Test tự gán | `1025` | Optional (mặc định `1025`) | `1025` (không publish host) |
| `SMTP_USER` | User SMTP | Không dùng | Trống với Mailpit | Optional | Để trống |
| `SMTP_PASS` | Mật khẩu SMTP | Không dùng | Trống với Mailpit | Optional | Để trống |
| `MAIL_FROM` | Địa chỉ gửi email nhắc lịch | Test tự cấu hình | `studio@gradstudio.test` | Optional | `studio@gradstudio.test` |
| `CORS_ORIGIN` | Origin cho CORS | Không cần | Trống (Vite proxy cùng origin `/api`) | Optional | Để trống |
| `PAYMENT_PROVIDER` | Tên provider thanh toán | Test tự gán | `vnpay` | Optional (fallback `vnpay`) | `vnpay` |
| `PAYMENT_TTL_MINUTES` | Thời hạn giao dịch (phút) | Test tự truyền | `15` | Optional (fallback `15`) | `15` |
| `VNP_TMN_CODE` | Mã merchant VNPAY Sandbox | Test tự gán giả lập | Trống khi smoke catalogue | Cần khi dùng Sandbox | Cấp riêng ngoài Git |
| `VNP_HASH_SECRET` | Khóa HMAC VNPAY Sandbox | Test tự sinh ngẫu nhiên | Trống khi smoke catalogue | Cần khi dùng Sandbox | Cấp riêng ngoài Git |
| `VNP_PAY_URL` | URL redirect VNPAY | Giá trị mẫu | Dùng mặc định của dịch vụ | Optional | `https://sandbox.vnpaytest.vn/paymentv2/vpcpay.html` |
| `VNP_RETURN_URL` | URL return sau thanh toán | Giá trị mẫu | `http://localhost:4173/thanh-toan/ket-qua` | Cần khi dùng Sandbox | `http://localhost:4173/thanh-toan/ket-qua` |

---

## 5. Database isolation

- Chạy container `postgres:17` trên mạng Docker `--internal` với DNS alias `pg` (không map cổng `5432` ra host).
- Tạo **hai database độc lập hoàn toàn**:
  - **`gs_test`:** chỉ dành cho `npm --prefix server test` (suite tự tạo/xóa schema tạm). Trước và sau khi test, `gs_test` phải ở trạng thái `0` bảng ứng dụng.
  - **`gs_demo`:** chỉ dành cho `npm --prefix server run seed`, `npm --prefix server start`, API smoke và `npm --prefix server run reminders`.
- **Xác nhận TCP readiness & đối chiếu target trước khi `seed`:**
  ```sh
  docker exec "${PG_CONTAINER}" pg_isready -h 127.0.0.1 -p 5432 -U "${PG_TMP_USER}" -d postgres
  docker exec "${PG_CONTAINER}" psql -U "${PG_TMP_USER}" -d "${DEMO_DB_NAME}" -Atc "SELECT current_database();"
  ```
- **Cảnh báo:** `seed.mjs` chạy `TRUNCATE TABLE ... RESTART IDENTITY CASCADE` trên toàn bộ `23` bảng ứng dụng và xóa ảnh cũ trong `UPLOAD_DIR`. Không bao giờ chạy `seed` trên database dùng chung hay database đang có dữ liệu thật.

---

## 6. HTTP test suite *(Nhóm Gate)*

- **Lệnh thực thi (offline, không cấp mạng ngoài, `DATABASE_URL` trỏ `gs_test`):**
  ```sh
  docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_INTERNAL}" --user "$(id -u):$(id -g)" \
    -e HOME=/work/npm-home -e npm_config_offline=true -e npm_config_update_notifier=false \
    -e DATABASE_URL="postgresql://${PG_TMP_USER}:${PG_TMP_PASS}@pg:5432/${TEST_DB_NAME}" \
    -v "${WORK_ROOT}/work:/work" -w /work/app node:22-slim \
    npm --prefix server test
  ```
- **Cơ chế hoạt động của suite (`server/test/`):**
  - Sử dụng `node --test test/*.test.mjs`. Các helper (`tv1.mjs`, `tv2.mjs`, `tv3.mjs`) lấy `DATABASE_URL`, tự tạo schema `tv1_<uuid>`, `tv2_<uuid>`, `tv3_<uuid>` với `?options=-c search_path=...`, nạp `server/db/schema.sql`, tạo thư mục upload tạm trong `os.tmpdir()` (`/tmp` bên trong container) và dọn sạch schema + upload tạm trong `t.after`.
  - Giao tiếp VNPAY & SMTP trong suite chạy 100% offline (ký HMAC giả lập + TCP mock `127.0.0.1:0`).
- **Kiểm tra tài nguyên tồn dư:** Khi hậu kiểm bên trong cùng container Node trước khi thoát và bằng SQL sau test, kỳ vọng `0` thư mục `gradstudio-*` còn sót trong `os.tmpdir()`, `0` bảng ứng dụng trong `gs_test` và `gs_demo`, `0` schema `tv*` tồn dư, `0` kết nối DB còn mở.
- **Kết quả lịch sử đã đo tại `aa92db2`:** `43` tests (`40` top-level TAP), `43` pass, `0` fail, `0` cancelled, `0` skipped, `0` todo, `36.49s` (`TEST_DURATION_S=37`), `exit 0`. *(Con số `43` phản ánh trạng thái `aa92db2`, không khóa cứng cho các commit sau khi bộ test được mở rộng.)*

---

## 7. Frontend production build *(Nhóm Gate / Build)*

- **Lệnh thực thi (offline, hoàn toàn không truyền `DATABASE_URL` hoặc `JWT_SECRET`):**
  ```sh
  docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_INTERNAL}" --user "$(id -u):$(id -g)" \
    -e HOME=/work/npm-home -e npm_config_offline=true -e npm_config_update_notifier=false \
    -v "${WORK_ROOT}/work:/work" -w /work/app node:22-slim \
    npm --prefix client run build
  ```
- **Xác minh artifacts:**
  - `client/dist/index.html` tồn tại và khác rỗng.
  - Toàn bộ file được tham chiếu trong `index.html` (CSS, JS module, `favicon.svg`) tồn tại thực tế trong `client/dist/`.
- **Kết quả lịch sử tại `aa92db2`:** `Vite v7.3.7`, `97 modules transformed`, `3.51s`, `exit 0`, `47` tệp trong `client/dist/`, `3/3` asset tham chiếu hợp lệ.
- **Giới hạn:** Production build thành công xác nhận bundling sạch, không thay thế kiểm thử giao diện trên trình duyệt (browser E2E).

---

## 8. Seed database và idempotency *(Nhóm Smoke / Integration)*

- **Lệnh thực thi (chạy 2 lần liên tiếp trên cùng `gs_demo` với `UPLOAD_DIR=/work/uploads`):**
  ```sh
  npm --prefix server run seed
  ```
- **Cách kiểm tra idempotency logic đúng chuẩn `seed.mjs`:**
  - `seed.mjs` sinh ngẫu nhiên mật khẩu hash (cho `STORY_CUSTOMERS`) và tiền tố `seedRunKey` (`randomUUID().slice(0, 8)`) trong tên file ảnh ở mỗi lần chạy, nên **không** so sánh chuỗi hash hay tên `storage_key` giống nhau từng ký tự giữa hai lượt.
  - Cần kiểm tra: (1) cả `23` bảng có số lượng dòng và tập khóa chính khớp 100% giữa lần 1 và lần 2; (2) `photos` có `144` bản ghi tương ứng đúng `144` tệp PNG thực tế (`> 0 bytes`) trong `UPLOAD_DIR`; (3) `0` ảnh thiếu, `0` ảnh rỗng, `0` ảnh mồ côi và `0` `staleKeys` từ lần 1 còn sót.
  - Lưu ý khi viết script kiểm tra PostgreSQL bằng `pg`: ép kiểu `a.attname::text` (ví dụ `json_agg(a.attname::text ...)`) thay vì `array_agg(a.attname)` vì kiểu `name[]` của PostgreSQL không tự phân giải thành JS Array.
- **Kết quả lịch sử tại `aa92db2`:** `SEED1_RC=0` (`1s`), `SEED2_RC=0` (`0s`), `23/23` bảng khớp dòng & PK, `144/144` ảnh hợp lệ, `0` thiếu/rỗng/mồ côi/tồn dư.

---

## 9. Express startup *(Nhóm Smoke / Integration)*

- **Lệnh thực thi:** `npm --prefix server start` (cổng `PORT=3001`, `DATABASE_URL` trỏ `gs_demo`, `JWT_SECRET` tạm ≥ 32 byte, `APP_NOW=` trống, `UPLOAD_DIR=/work/uploads`; không cần `marking.env` hay credential VNPAY Sandbox thật khi chạy smoke catalogue/booking/reminder).
- **Quản lý tiến trình & readiness:** Đợi `http://127.0.0.1:3001/api/services` trả HTTP `200` trong timeout tối đa **`30s`**; lưu PID tiến trình nền và dừng chủ động bằng `SIGTERM` sau khi hoàn thành (exit code `143` khi dừng chủ động, phân biệt với crash runtime).

---

## 10. Vite preview và API proxy *(Nhóm Smoke / Integration)*

- **Lệnh thực thi (chạy chung container Node với Express, không truyền env backend nhạy cảm):**
  ```sh
  npm --prefix client run preview -- --port 4173 --strictPort --host 127.0.0.1
  ```
- **Giải thích kiến trúc mạng proxy:** [client/vite.config.js](../client/vite.config.js) cố định proxy `/api -> http://localhost:3001`. Trong phương án Docker `--internal`, Express (`3001`) và Vite preview (`4173`) chạy **chung trong một container Node**, vì vậy lệnh probe gửi vào địa chỉ loopback nội bộ bên trong container (`http://127.0.0.1:4173/api/services`).
- **Lưu ý ranh giới host/container:** Không xuất cổng `4173`/`3001` ra host trong quy trình này nên không mở `http://localhost:4173` từ trình duyệt host. Nếu cần chạy thử trực tiếp từ trình duyệt host ở lượt diễn tập khác, cần phương án map cổng hoặc chạy trực tiếp bằng Node 22 host (cần kiểm chứng riêng).

---

## 11. HTTP smoke và API integration *(Nhóm Smoke / Integration)*

Thực hiện HTTP probe từ bên trong container Node dùng chung:

1. **Smoke catalogue & static HTML:**
   - `GET http://127.0.0.1:3001/api/services` -> kỳ vọng `200`, `application/json`, danh sách dịch vụ từ `gs_demo`.
   - `GET http://127.0.0.1:4173/` -> kỳ vọng `200`, `text/html`, khớp nội dung `client/dist/index.html` và asset JS/CSS/icon trả `200`.
   - `GET http://127.0.0.1:4173/api/services` -> kỳ vọng `200`, nội dung JSON trùng khớp hoàn toàn với gọi trực tiếp Express.
2. **Luồng API Admin đổi lịch hợp lệ (`GS-1021`):**
   - `POST /api/auth/login` bằng tài khoản demo Admin (`thao@gradstudio.test` / password demo trong `seed.mjs`), kiểm `GET /api/auth/me` (`admin`). Giữ token trong bộ nhớ, không ghi vào log.
   - `GET /api/bookings/GS-1021` -> xác nhận `booked`, `deposit_paid`, các job `todo`.
   - `GET /api/schedule?date=YYYY-MM-DD` (tùy chọn xem lịch ngày dự kiến) -> gọi `POST /api/availability/check` với `{ date, items }` giữ nguyên phạm vi makeup (`u-mai`, `roomId: null`) + shoot (`u-ha`, `r-a`), chỉ tiếp tục khi `available === true` và `clashes` rỗng.
   - Gọi `PATCH /api/bookings/GS-1021` bằng đúng payload vừa kiểm -> xác nhận `200`, lịch/job/`resource_reservations` cập nhật và sinh `1` reminder `queued` (`cancelled_at IS NULL`).
3. **Phân biệt `DEMO_USERS` và `STORY_CUSTOMERS` (`u-bao`):**
   - Tài khoản khách hàng `u-bao` (chủ `GS-1021`) thuộc nhóm `STORY_CUSTOMERS` trong `server/src/seed.mjs` với mật khẩu băm ngẫu nhiên (`hashScrypt(randomBytes(32).toString('hex'))`), không có mật khẩu demo cố định.
   - Không sửa mật khẩu hay giả lập JWT; kiểm chứng reminder `GS-1021` bằng truy vấn SQL chỉ đọc + dispatcher + Mailpit API, và ghi nhận `GET /api/reminders` dưới phiên `u-bao` là **`NOT RUN`**. Có thể đăng nhập khách hàng demo `u-linh` gọi `GET /api/reminders` để kiểm tra reminder mẫu `rm-1017` (`sent`) và xác nhận không lộ reminder của `GS-1021`.

---

## 12. Mailpit và `APP_NOW` *(Smoke bổ sung tùy chọn — chạy trước Phần B Cleanup)*

Chèn hai khối Bash dưới đây và các thao tác ở bước 2–3 vào cuối script Phần A, sau bước 9. Hai khối chỉ khởi động và kiểm tra hộp thư. Để kiểm tra đủ ba mốc, chuẩn bị cả luồng API và dispatcher trong cùng phiên. Không bật `set -x`, in token hay lưu mật khẩu và JWT secret vào metadata hoặc log.

1. **Khởi động Mailpit nội bộ (sau Bước 9 của Quick Start, không publish cổng `1025`/`8025` ra host; dùng đúng `RUN_ID`, `MAILPIT_CONTAINER`, `NET_INTERNAL` của phiên):**
   ```sh
   docker run -d --name "${MAILPIT_CONTAINER}" --label "gradstudio.session=${RUN_ID}" \
     --network "${NET_INTERNAL}" --network-alias mailpit axllent/mailpit:latest
   ```
   Kiểm tra readiness API `http://mailpit:8025/api/v1/messages` từ container `node:22-slim` trên `${NET_INTERNAL}` với timeout tổng `30s` (mỗi lần `fetch` gắn `AbortSignal.timeout(2000)`), bắt buộc cả HTTP `200` lẫn `typeof body.total === "number" && body.total === 0` (trả exit code khác `0` ngay nếu hộp thư ban đầu không trống):
   ```sh
   docker run --rm --label "gradstudio.session=${RUN_ID}" --network "${NET_INTERNAL}" node:22-slim node -e '
     (async () => {
       const deadline = Date.now() + 30000;
       while (Date.now() < deadline) {
         let res;
         try {
           res = await fetch("http://mailpit:8025/api/v1/messages", { signal: AbortSignal.timeout(2000) });
         } catch {
           await new Promise(r => setTimeout(r, 500));
           continue;
         }
         if (res.status === 200) {
           const body = await res.json();
           if (!body || typeof body.total !== "number") {
             throw new Error("Unexpected Mailpit payload: missing numeric total");
           }
           if (body.total !== 0) {
             throw new Error("Mailpit mailbox not empty before smoke: total=" + body.total);
           }
           console.log("MAILPIT_READY total=" + body.total);
           process.exit(0);
         }
         await new Promise(r => setTimeout(r, 500));
       }
       throw new Error("Mailpit readiness timeout after 30s");
     })().catch(e => { console.error(e); process.exit(1); });
   '
   ```
2. **Tạo reminder & kiểm chứng độc lập thời điểm gửi R9:** Container bước 9 đã thoát. Dùng lại cấu hình container Node của bước 9 trên mạng nội bộ, khởi động lại Express với `gs_demo`, `TEMP_JWT_SECRET` cấp cho `JWT_SECRET`, `APP_NOW=""` và `SMTP_HOST=mailpit SMTP_PORT=1025 MAIL_FROM=studio@gradstudio.test`. Chờ Express sẵn sàng, gọi API từ cùng container để đổi lịch `GS-1021` theo Mục 11; từ lịch mới và cấu hình `settings.reminder_hours_before` trong DB (`24`), tính độc lập `expectedSendAt = earliestPreparationTime - reminderHoursBefore` (theo múi giờ `+07:00`, có makeup lấy mốc makeup, không gọi lại hàm `computeReminderPlan()` của app) và xác nhận khớp tuyệt đối với `reminders.send_at`.
3. **Chạy `npm --prefix server run reminders` ở 3 mốc động từ `sendAt` thực tế** (dùng cùng `DATABASE_URL` của `gs_demo` trong container trên, giữ Express đến khi hoàn tất rồi dừng bằng trap như bước 9. Chỉ truyền mốc `APP_NOW` vào từng tiến trình dispatcher, giữ `.env.example` nguyên vẹn, `SMTP_HOST=mailpit`, `SMTP_PORT=1025`; khi đọc Mailpit API sau lượt `T2`, gắn timeout tổng `15s` và `AbortSignal.timeout(2000)` cho từng `fetch`):

| Mốc (`APP_NOW` theo UTC+7) | `claimed` | `sent` | `failed` | `email_status` | `Mailpit total` |
|---|---:|---:|---:|---|---:|
| **`T1 = sendAt - 60 giây`** *(trước hạn)* | `0` | `0` | `0` | `queued` | `0` |
| **`T2 = sendAt`** *(đúng hạn)* | `1` | `1` | `0` | `sent` | `1` *(đúng `bao@gradstudio.test`, `GS-1021`, ngày & giờ chuẩn bị)* |
| **`T3 = sendAt + 60 giây`** *(chạy lặp)* | `0` | `0` | `0` | `sent` | `1` *(cùng Message ID, `0` thư trùng)* |

*(Bảng trên là kết quả quan sát được tại baseline `aa92db2`, dùng đồng hồ giả lập `APP_NOW` cục bộ theo giờ thực thi kiểm thử tách biệt.)*

---

## 13. Cleanup *(Nhóm Cleanup)*

Thực hiện đúng trình tự an toàn để xử lý cả lượt chạy thành công lẫn lỗi giữa chừng, bảo toàn bằng chứng trước khi xóa và không đụng container dự án khác:
1. Rà sạch credential/password/token trong toàn bộ log bổ sung (nếu có).
2. Sao chép các tệp `*.log` trong `${WORK_ROOT}/work` ra ngoài (mặc định `/tmp/${RUN_ID}-logs`). Nếu đặt `PRESERVE_LOG_DIR`, dùng thư mục riêng thuộc người chạy, không phải symlink. Phần B từ chối đường dẫn thực trùng hoặc nằm dưới `WORK_ROOT` trước khi sao chép. Sao lưu xong, script chạy `sha256sum -c SHA256SUMS.precleanup`. Nếu sao chép hoặc kiểm tra thất bại, script dừng trước khi xóa.
3. Dừng tiến trình Express & Vite trong container app (`SIGTERM`).
4. Nếu Phần A dừng giữa chừng, gọi lại Phần B với đối số `/tmp/gs-clean.XXXXXX`. Parser chỉ đọc các khóa cho phép từ `${WORK_ROOT}/session-ids.env` (file `0600` tách biệt ngoài mount `${WORK_ROOT}/work`, **không** dùng `source`/`.`/`eval`), xác thực đường dẫn khớp chính xác `^/tmp/gs-clean\.[A-Za-z0-9]{6}$`, non-symlink và thuộc UID hiện tại (`[ -O ... ]`).
5. Kiểm tra Docker daemon sẵn sàng (`docker info`), xác minh từng container (`${MAILPIT_CONTAINER}`, `${PG_CONTAINER}`) và network (`${NET_EGRESS}`, `${NET_INTERNAL}`) mang đúng nhãn `gradstudio.session=${RUN_ID}` (phân biệt không tồn tại với lỗi Docker daemon), suy ra volume `${RUN_ID}-pgdata` từ `RUN_ID` đã xác minh kể cả khi container PG đã bị xóa, kiểm tra nhãn phiên và bảo đảm volume không còn container tham chiếu, rồi mới xóa đích danh từng tài nguyên; không dùng `|| true` che lỗi xóa ở tài nguyên bắt buộc phải sạch và **tuyệt đối không** dùng `docker system prune`, `docker volume prune`, `docker network prune`, `docker container prune` hay wildcard chưa kiểm chứng.
6. Xác nhận `docker ps -a --filter "label=gradstudio.session=${RUN_ID}"`, `docker network ls --filter "label=gradstudio.session=${RUN_ID}"` và `docker volume ls --filter "label=gradstudio.session=${RUN_ID}"` đều không trả về ID khi dùng `-q` trước khi `rm -rf "${WORK_ROOT}"` (mọi lỗi trước bước này giữ nguyên `${WORK_ROOT}/session-ids.env` để xử lý tiếp), kiểm tra `[ ! -e "${WORK_ROOT}" ]` và `git status -sb` của repo gốc sạch.
7. Lưu log hậu kiểm cleanup và tạo `SHA256SUMS` cuối cùng.

---

## 14. Troubleshooting

| Triệu chứng | Nguyên nhân có thể | Cách kiểm tra | Cách xử lý an toàn |
|---|---|---|---|
| Lỗi `engines` hoặc API JS mới | Shell host đang chạy `/usr/bin/node` v20 | `node -v` | Chạy qua container `node:22-slim` (v22) hoặc PATH NVM Node 22 trực tiếp |
| `nvm exec 22` lỗi `prefix` (`exit 127`) | `$HOME/.npmrc` có dòng `prefix=...` | `cat ~/.npmrc` | Dùng `node:22-slim` với `HOME=/work/npm-home` (không sửa `.npmrc` cá nhân) |
| `EADDRINUSE` trên cổng `5432`, `1025`, `8025` | Container dự án khác đang dùng cổng host | `ss -tlnp` | Dùng mạng Docker `--internal` với DNS alias `pg` và `mailpit`, không map ra host |
| Kết nối nhầm PostgreSQL 16 của host | Trỏ `localhost:5432` thay vì alias container | `SELECT version();` | Đặt `DATABASE_URL` trỏ `pg:5432` bên trong `--network "${NET_INTERNAL}"` |
| `npm test` báo lỗi xác thực hoặc schema | Sai `DATABASE_URL` (hoặc nhầm `TEST_DATABASE_URL`) | Kiểm tra biến môi trường truyền vào lệnh | Luôn đặt `DATABASE_URL` trỏ `gs_test` (chỉ có 1 biến kết nối DB được code đọc) |
| `start.mjs` thoát mã `1` kèm thông báo `JWT_SECRET` | Thiếu hoặc rỗng `JWT_SECRET` khi khởi động Express | Kiểm tra log stdout/stderr của Express | Truyền `JWT_SECRET` tạm ≥ 32 ký tự (bắt buộc ở `assertValidStartupConfig`) |
| Lệnh `psql`/`seed` báo connection refused ngay sau `docker run` | Postgres 17 đang khởi tạo hoặc mới lắng nghe Unix socket, chưa mở TCP `:5432` | `docker exec ... pg_isready -h 127.0.0.1 -p 5432` | Chờ vòng lặp `pg_isready -h 127.0.0.1 -p 5432` (timeout `30s`) trước khi `CREATE DATABASE` / `seed` |
| `ENOTFOUND pg` hoặc `ENOTFOUND mailpit` | Container Node chưa gắn đúng `--network "${NET_INTERNAL}"` | `getent hosts pg` | Kiểm tra `docker network inspect "${NET_INTERNAL}"` và truyền `--network-alias` đúng |
| `npm ci` lỗi mạng | Đã tạo container trên mạng `--internal` ở bước cài | Kiểm tra `--network` khi `npm ci` | Tách bước `npm ci` dùng mạng egress tạm, xong mới gỡ mạng egress |
| `vite build` lỗi thiếu binary `esbuild` | Cài `client/` có gắn nhầm `--ignore-scripts` | Chạy `client/node_modules/.bin/esbuild --version` | Xóa `client/node_modules` tạm và chạy `npm --prefix client ci` không gắn `--ignore-scripts` |
| Host `rm -rf` lỗi `Permission denied` trong `/tmp` | Container chạy bằng `root` tạo `node_modules` | `ls -ld /tmp/...` | Luôn thêm `--user "$(id -u):$(id -g)"` khi chạy `docker run` |
| Phần B báo lỗi symlink/metadata/nhãn `gradstudio.session` hoặc `Docker daemon` | Metadata bị sửa sai, container/network mang nhãn khác hoặc Docker daemon chưa chạy | Kiểm tra thông báo stderr của script cleanup | Giữ nguyên `${WORK_ROOT}/session-ids.env`, khắc phục Docker hoặc đối chiếu `docker ps -a --filter "label=gradstudio.session=..."` rồi chạy lại Phần B |
| Probe `http://127.0.0.1:4173/api/services` lỗi proxy | Vite preview chạy ở container khác hoặc host khác Express | `ps aux` trong container app | Khởi động Express (`3001`) và Vite preview (`4173`) chung trong cùng container Node |
| Mailpit readiness báo `not empty before smoke` | Dùng lại container Mailpit cũ chưa sạch hộp thư | Kiểm tra `GET http://mailpit:8025/api/v1/messages` (`body.total`) | Chỉ dùng container Mailpit mới theo `RUN_ID`; dọn container cũ trước khi chạy lại |
| Dispatcher trả `claimed=0, sent=0` bất ngờ | Reminder chưa tới hạn `send_at` theo đồng hồ đang dùng | Đối chiếu `reminders.send_at` và `APP_NOW` | Truyền `APP_NOW` đúng mốc từ `send_at` (hoặc kiểm tra booking chưa ở `booked`) |
| Mailpit `total=0` sau `seed` | `seed.mjs` chỉ tạo `rm-1017` ở trạng thái `sent` | Truy vấn `SELECT id, email_status FROM reminders` | Dùng API Admin đổi lịch hợp lệ `GS-1021` để sinh reminder `queued` rồi mới chạy dispatcher |
| Không đăng nhập được `u-bao` (`401`) | `u-bao` thuộc `STORY_CUSTOMERS` sinh password ngẫu nhiên | Đọc `server/src/seed.mjs` (`STORY_CUSTOMERS`) | Dùng tài khoản `DEMO_USERS` (`u-thao` admin, `u-linh` customer) cho API và SQL đọc cho `u-bao` |
| *(Đã gặp thực tế)* Script inspect báo `TypeError: t.pk_cols.map is not a function` | `array_agg(a.attname)` trả kiểu PostgreSQL `name[]` | Kiểm tra kiểu dữ liệu query `pg_attribute` | Ép kiểu `a.attname::text` với `json_agg(...)` trong script kiểm tra tạm *(không đụng source app)* |

---

## 15. Verification results, limitations và handover

- **Kết quả tổng hợp đã xác minh tại SHA `aa92db2e11a70cdf8ea8dd05a75a52e8fce65e0d` (`17/12/2026`):**
  - `server ci --ignore-scripts` (`exit 0`, `103` gói), `client ci` (`exit 0`, `73` gói, `esbuild 0.28.2`).
  - `npm --prefix server test` offline trên `gs_test`: `43/43 PASS` (`0` fail/cancelled/skipped/todo, `36.49s`), `gs_demo` `0` bảng.
  - `npm --prefix client run build` offline: `Vite v7.3.7`, `97` modules, `47` tệp, `3/3` asset hợp lệ, `exit 0`.
  - `npm --prefix server run seed` x2 trên `gs_demo`: `23/23` bảng khớp dòng & PK, `144/144` ảnh hợp lệ.
  - Smoke Express (`3001`) + Vite preview (`4173 --strictPort`): `200`, JSON/HTML khớp; Admin đổi lịch `GS-1021` (`200`); `expectedSendAt` khớp DB; Mailpit qua ba mốc `APP_NOW` ghi nhận số thư mới từng lượt `0 → 1 → 0`, tổng thư trong hộp `0 → 1 → 1`; tổng kết Phase 1.4 đạt `40 PASS / 1 NOT RUN / 0 FAIL`; cleanup hoàn tất, repo gốc sạch.
- **Giới hạn & cảnh báo (phân biệt bước trong Quick Start vs bước kiểm chứng bổ sung Phase 1.2–1.4):**
  - *Trong Quick Start:* gồm export vào `${WORK_ROOT}/work`, PostgreSQL 17, `npm ci`, `esbuild` offline, `npm test` trên `gs_test`, `npm run build`, `seed` x2 trên `gs_demo`, smoke Express + Vite preview (`/` và `/api/services`) và cleanup tách biệt an toàn.
  - *Kiểm chứng bổ sung đã chạy riêng ở Phase 1.2–1.4 (không nằm trong Quick Start tối giản):* đối chiếu `324/324` Git blob hash, `npm ls --offline` trước/sau, `23` bảng PK hash & `144` PNG `storage_key` check, đổi lịch `GS-1021` qua API Admin, tính độc lập `expectedSendAt`, Mailpit + `APP_NOW` 3 mốc (thư mới từng lượt `0 → 1 → 0`, tổng thư `0 → 1 → 1`), và bộ manifest `SHA256SUMS`.
  - *Trạng thái chưa kiểm / giới hạn:* `GET /api/reminders` phiên `u-bao` = `NOT RUN`; smoke HTTP chưa thay thế browser E2E; chưa chạy VNPAY Sandbox thật với `marking.env`; chưa xử lý `2 high` (`server`) và `1 critical` (`client`) từ lockfile hiện hữu; chưa thay thế `P5-06`, `P5-13` và lượt chạy trên `final` (`P5-17`).
- **A1 trên `6101e69` (19/12/2026) — đạt có điều kiện.** Lượt 1 dừng ở bước 3 do Docker hết subnet tự cấp. Lượt 2 dừng do script kiểm chứng đọc sai trường khách hàng. Sau khi sửa phép kiểm thành `customer.id`, lượt 3 đạt `43/43` HTTP tests, build, seed hai lần, smoke Express/Vite và Mailpit. Phần B nguyên văn dọn sạch cả ba phiên.
  - A1 chỉ định subnet trống, dùng thêm proxy giới hạn tải gói và các phép kiểm riêng. Proxy này không bắt buộc trong Quick Start. Đoạn thay thế ở mục [Docker hết subnet](#docker-hết-subnet) mới được kiểm tra tĩnh.
- **Phạm vi bàn giao dự kiến *(trạng thái chờ xác nhận từ thành viên nhận)*:**

| Thành viên & Task | Nội dung bàn giao từ `P5-04` |
|---|---|
| **TV2 Kiệt — `P5-06`** | Phiên bản runtime (`Node v22.23.5`, `PG 17.12`), lệnh cài `server ci --ignore-scripts` / `client ci`, lệnh `npm test` trên `gs_test` và `npm run build` |
| **TV2 Kiệt — `P5-13`** | Quick Start + toàn bộ quy trình tái lập sạch từ thư mục trắng, seed x2, proxy Vite `:4173` và lưu ý `u-bao` / `APP_NOW` |
| **TV3 Nhựt — `P5-04 review`** | Phạm vi đã kiểm, 41 tiêu chí smoke, bảng giới hạn và kết quả cleanup |
| **TV3 Nhựt — `P5-12`** | Toàn bộ danh sách lệnh chạy & biến môi trường để tổng hợp phần *How to run them* trong `HARNESS.md` |

---

## Bảng phân loại lệnh tổng hợp

| Nhóm | Lệnh (từ gốc checkout/export) | Mục đích | Trạng thái ở `P5-04` |
|---|---|---|---|
| **Setup** | `npm --prefix server ci --ignore-scripts` | Cài dependency backend theo lockfile (cần mạng ở bước cài) | Đã kiểm chứng (`exit 0`) |
| **Setup** | `npm --prefix client ci` | Cài dependency frontend + `esbuild` theo lockfile (cần mạng ở bước cài) | Đã kiểm chứng (`exit 0`) |
| **Gate** | `npm --prefix server test` | Chạy HTTP test suite trên `gs_test` (offline) | Đã kiểm chứng (`exit 0`, `43/43`) |
| **Gate / Build** | `npm --prefix client run build` | Đóng gói production `client/dist/` (offline) | Đã kiểm chứng (`exit 0`, `47` tệp) |
| **Smoke** | `npm --prefix server run seed` | Nạp dữ liệu demo + 144 PNG vào `gs_demo` (chạy 2 lần kiểm idempotency) | Đã kiểm chứng (`exit 0` x2) |
| **Smoke** | `npm --prefix server start` | Khởi động Express API (`3001`, dùng `gs_demo`) | Đã kiểm chứng (`365 ms` ready) |
| **Smoke** | `npm --prefix client run preview -- --port 4173 --strictPort --host 127.0.0.1` | Phục vụ `client/dist/` và proxy `/api` sang Express | Đã kiểm chứng (`7 ms` ready) |
| **Smoke** | `npm --prefix server run reminders` | Chạy dispatcher gửi email nhắc lịch qua Mailpit nội bộ | Thư mới từng lượt `0 → 1 → 0`, tổng thư `0 → 1 → 1` |
| **Cleanup** | `docker rm -f` / `docker volume rm` / `docker network rm` / `rm -rf` | Dọn chính xác tài nguyên của phiên chạy | Đã dọn phiên Phase 1.4. Named volume và thao tác chạy lại ở Phase 1.5D mới kiểm tra tĩnh |
| **Gate (PA5 sắp tới)** | `format:check`, `lint`, `.github/workflows/ci.yml` PA5 | Kiểm định dạng, lint (`P5-05`) & đồng bộ CI (`P5-07`) | **Chưa triển khai ở `P5-04`** |
