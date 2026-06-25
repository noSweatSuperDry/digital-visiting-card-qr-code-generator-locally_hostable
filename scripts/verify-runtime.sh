#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${VERIFY_RUNTIME_BASE_URL:-${NEXTAUTH_URL:-http://localhost:3000}}"
BASE_URL="${BASE_URL%/}"
RUN_ID="$(date +%s)-${RANDOM}"
WORK_DIR="${TMPDIR:-/tmp}/your_company_name-runtime-verify-${RUN_ID}"

mkdir -p "${WORK_DIR}"

ADMIN_COOKIES="${WORK_DIR}/admin.cookies"
USER_COOKIES="${WORK_DIR}/user.cookies"
BLOCKED_COOKIES="${WORK_DIR}/blocked.cookies"
REMOVED_COOKIES="${WORK_DIR}/removed.cookies"

assert_status() {
  local actual="$1"
  local expected="$2"
  local label="$3"

  if [[ "${actual}" != "${expected}" ]]; then
    echo "${label} returned ${actual}; expected ${expected}." >&2
    exit 1
  fi
}

assert_redirect() {
  local actual="$1"
  local label="$2"

  if [[ "${actual}" != "302" && "${actual}" != "307" && "${actual}" != "308" ]]; then
    echo "${label} returned ${actual}; expected redirect." >&2
    exit 1
  fi
}

assert_not_status() {
  local actual="$1"
  local forbidden="$2"
  local label="$3"

  if [[ "${actual}" == "${forbidden}" ]]; then
    echo "${label} returned forbidden status ${forbidden}." >&2
    exit 1
  fi
}

json_value() {
  local file="$1"
  local expression="$2"

  node -e "const fs=require('fs'); const data=JSON.parse(fs.readFileSync(process.argv[1], 'utf8')); const value=(${expression})(data); if (value === undefined || value === null) process.exit(2); process.stdout.write(String(value));" "${file}"
}

login() {
  local email="$1"
  local password="$2"
  local cookie_file="$3"
  local csrf_file="${WORK_DIR}/csrf-${email//[^a-zA-Z0-9]/-}.json"
  local login_file="${WORK_DIR}/login-${email//[^a-zA-Z0-9]/-}.json"
  local status
  local csrf_token

  status="$(curl -sS -c "${cookie_file}" -o "${csrf_file}" -w "%{http_code}" "${BASE_URL}/api/auth/csrf")"
  assert_status "${status}" "200" "CSRF for ${email}"
  csrf_token="$(json_value "${csrf_file}" "data => data.csrfToken")"

  status="$(
    curl -sS \
      -b "${cookie_file}" \
      -c "${cookie_file}" \
      -o "${login_file}" \
      -w "%{http_code}" \
      -X POST \
      -H "Content-Type: application/x-www-form-urlencoded" \
      --data-urlencode "csrfToken=${csrf_token}" \
      --data-urlencode "email=${email}" \
      --data-urlencode "password=${password}" \
      --data-urlencode "callbackUrl=${BASE_URL}/dashboard" \
      --data-urlencode "json=true" \
      "${BASE_URL}/api/auth/callback/credentials?json=true"
  )"

  printf "%s" "${status}"
}

get_status() {
  local path="$1"
  local cookie_file="${2:-}"
  local output_file="${3:-${WORK_DIR}/response.out}"

  if [[ -n "${cookie_file}" ]]; then
    curl -sS -b "${cookie_file}" -o "${output_file}" -w "%{http_code}" "${BASE_URL}${path}"
  else
    curl -sS -o "${output_file}" -w "%{http_code}" "${BASE_URL}${path}"
  fi
}

post_json() {
  local path="$1"
  local cookie_file="$2"
  local payload="$3"
  local output_file="$4"
  local method="${5:-POST}"

  curl -sS \
    -b "${cookie_file}" \
    -o "${output_file}" \
    -w "%{http_code}" \
    -X "${method}" \
    -H "Content-Type: application/json" \
    -d "${payload}" \
    "${BASE_URL}${path}"
}

mutate() {
  local path="$1"
  local cookie_file="$2"
  local method="${3:-POST}"
  local output_file="${4:-${WORK_DIR}/mutate.out}"

  curl -sS \
    -b "${cookie_file}" \
    -o "${output_file}" \
    -w "%{http_code}" \
    -X "${method}" \
    "${BASE_URL}${path}"
}

login_status="$(login "admin@example.com" "Admin123!" "${ADMIN_COOKIES}")"
assert_status "${login_status}" "200" "Admin login"

login_status="$(login "user@example.com" "User123!" "${USER_COOKIES}")"
assert_status "${login_status}" "200" "User login"

assert_status "$(get_status "/login")" "200" "/login"
assert_status "$(get_status "/register")" "200" "/register"
assert_status "$(get_status "/dashboard" "${USER_COOKIES}")" "200" "User dashboard"
assert_status "$(get_status "/admin" "${ADMIN_COOKIES}")" "200" "Admin dashboard"
assert_redirect "$(get_status "/admin" "${USER_COOKIES}")" "Non-admin admin page"

PUBLIC_API_JSON="${WORK_DIR}/public-api.json"
assert_status "$(get_status "/api/card/amina-green" "" "${PUBLIC_API_JSON}")" "200" "Public card API"
node -e "const fs=require('fs'); const data=JSON.parse(fs.readFileSync(process.argv[1], 'utf8')); const forbidden=['id','passwordHash','role','status','qrCodeUrl','createdAt','updatedAt','removedAt']; const leaked=forbidden.filter((key)=>Object.prototype.hasOwnProperty.call(data.user, key)); if (leaked.length) { console.error('Public API leaked fields: '+leaked.join(', ')); process.exit(1); }" "${PUBLIC_API_JSON}"

REGISTER_EMAIL="verify-register-${RUN_ID}@example.com"
ADMIN_CREATED_EMAIL="verify-admin-${RUN_ID}@example.com"
REGISTER_SLUG="verify-register-${RUN_ID}"
ADMIN_CREATED_SLUG="verify-admin-${RUN_ID}"
REGISTER_JSON="${WORK_DIR}/register.json"
ADMIN_CREATE_JSON="${WORK_DIR}/admin-create.json"
FORBIDDEN_JSON="${WORK_DIR}/forbidden-create.json"

register_payload="$(node -e "process.stdout.write(JSON.stringify({email:'${REGISTER_EMAIL}',password:'Runtime123!',name:'Runtime Registered',position:'Verifier',phone:'+358 40 555 0101',companyName:'your_company_name',cardSlug:'${REGISTER_SLUG}',role:'ADMIN',status:'REMOVED',socials:[]}))")"
assert_status "$(post_json "/api/register" "${USER_COOKIES}" "${register_payload}" "${REGISTER_JSON}")" "201" "Registration"
REGISTER_ID="$(json_value "${REGISTER_JSON}" "data => data.user.id")"
REGISTER_ROLE="$(json_value "${REGISTER_JSON}" "data => data.user.role")"
REGISTER_STATUS="$(json_value "${REGISTER_JSON}" "data => data.user.status")"
assert_status "${REGISTER_ROLE}" "USER" "Registration role"
assert_status "${REGISTER_STATUS}" "ACTIVE" "Registration status"

forbidden_payload="$(node -e "process.stdout.write(JSON.stringify({email:'forbidden-${RUN_ID}@example.com',password:'Runtime123!',name:'Forbidden User',position:'Verifier',cardSlug:'forbidden-${RUN_ID}',socials:[]}))")"
assert_status "$(post_json "/api/users" "${USER_COOKIES}" "${forbidden_payload}" "${FORBIDDEN_JSON}")" "403" "User create without admin"

admin_create_payload="$(node -e "process.stdout.write(JSON.stringify({email:'${ADMIN_CREATED_EMAIL}',password:'Runtime123!',name:'Runtime Admin Created',position:'Verifier',companyName:'your_company_name',cardSlug:'${ADMIN_CREATED_SLUG}',role:'USER',socials:[]}))")"
assert_status "$(post_json "/api/users" "${ADMIN_COOKIES}" "${admin_create_payload}" "${ADMIN_CREATE_JSON}")" "201" "Admin create user"
ADMIN_CREATED_ID="$(json_value "${ADMIN_CREATE_JSON}" "data => data.user.id")"

USER_SEARCH_JSON="${WORK_DIR}/user-search.json"
assert_status "$(get_status "/api/users?search=user%40example.com" "${ADMIN_COOKIES}" "${USER_SEARCH_JSON}")" "200" "Admin user search"
SEEDED_USER_ID="$(json_value "${USER_SEARCH_JSON}" "data => (data.users.find((user) => user.email === 'user@example.com') || {}).id")"
assert_status "$(get_status "/api/users/${ADMIN_CREATED_ID}" "${USER_COOKIES}")" "403" "User reading another user"

USER_PROFILE_JSON="${WORK_DIR}/user-profile.json"
PROFILE_UPDATE_JSON="${WORK_DIR}/profile-update.json"
PROFILE_RESTORE_JSON="${WORK_DIR}/profile-restore.json"
assert_status "$(get_status "/api/users/${SEEDED_USER_ID}" "${USER_COOKIES}" "${USER_PROFILE_JSON}")" "200" "User reading own profile"
ORIGINAL_COMPANY="$(json_value "${USER_PROFILE_JSON}" "data => data.user.companyName || ''")"
profile_update_payload="$(node -e "const fs=require('fs'); const user=JSON.parse(fs.readFileSync(process.argv[1], 'utf8')).user; const payload={email:user.email,name:user.name,position:user.position,phone:user.phone,companyName:'your_company_name Runtime ${RUN_ID}',website:user.website,imageUrl:user.imageUrl,companyLogoUrl:user.companyLogoUrl,cardSlug:user.cardSlug,socials:user.socials.map(({id,platform,label,url,icon})=>({id,platform,label,url,icon}))}; process.stdout.write(JSON.stringify(payload));" "${USER_PROFILE_JSON}")"
assert_status "$(post_json "/api/users/${SEEDED_USER_ID}" "${USER_COOKIES}" "${profile_update_payload}" "${PROFILE_UPDATE_JSON}" "PATCH")" "200" "User profile update"
UPDATED_COMPANY="$(json_value "${PROFILE_UPDATE_JSON}" "data => data.user.companyName")"
assert_status "${UPDATED_COMPANY}" "your_company_name Runtime ${RUN_ID}" "Updated profile company"
profile_restore_payload="$(node -e "const fs=require('fs'); const user=JSON.parse(fs.readFileSync(process.argv[1], 'utf8')).user; const payload={email:user.email,name:user.name,position:user.position,phone:user.phone,companyName:process.argv[2],website:user.website,imageUrl:user.imageUrl,companyLogoUrl:user.companyLogoUrl,cardSlug:user.cardSlug,socials:user.socials.map(({id,platform,label,url,icon})=>({id,platform,label,url,icon}))}; process.stdout.write(JSON.stringify(payload));" "${USER_PROFILE_JSON}" "${ORIGINAL_COMPANY}")"
assert_status "$(post_json "/api/users/${SEEDED_USER_ID}" "${USER_COOKIES}" "${profile_restore_payload}" "${PROFILE_RESTORE_JSON}" "PATCH")" "200" "User profile restore"

QR_JSON="${WORK_DIR}/qr.json"
assert_status "$(mutate "/api/users/${SEEDED_USER_ID}/qr" "${USER_COOKIES}" "POST" "${QR_JSON}")" "200" "User QR generation"
node -e "const fs=require('fs'); const data=JSON.parse(fs.readFileSync(process.argv[1], 'utf8')); if (!data.pngDataUrl?.startsWith('data:image/png;base64,')) throw new Error('QR PNG missing'); if (!data.svg?.includes('<svg')) throw new Error('QR SVG missing'); if (!data.publicUrl?.endsWith('/card/amina-green')) throw new Error('QR URL mismatch');" "${QR_JSON}"

TXT_FILE="${WORK_DIR}/not-image.txt"
PNG_FILE="${WORK_DIR}/pixel.png"
echo "not an image" > "${TXT_FILE}"
node -e "const fs=require('fs'); fs.writeFileSync(process.argv[1], Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQotBAAAAABJRU5ErkJggg==', 'base64'));" "${PNG_FILE}"
assert_status "$(curl -sS -b "${USER_COOKIES}" -o "${WORK_DIR}/upload-invalid.json" -w "%{http_code}" -F "file=@${TXT_FILE};type=text/plain" "${BASE_URL}/api/uploads")" "400" "Invalid image upload"
assert_status "$(curl -sS -b "${USER_COOKIES}" -o "${WORK_DIR}/upload-valid.json" -w "%{http_code}" -F "file=@${PNG_FILE};type=image/png" "${BASE_URL}/api/uploads")" "200" "Valid image upload"
UPLOAD_URL="$(json_value "${WORK_DIR}/upload-valid.json" "data => data.url")"
case "${UPLOAD_URL}" in
  /uploads/*) ;;
  *) echo "Upload URL was invalid: ${UPLOAD_URL}" >&2; exit 1 ;;
esac

ANALYTICS_BEFORE_JSON="${WORK_DIR}/analytics-before.json"
ANALYTICS_AFTER_JSON="${WORK_DIR}/analytics-after.json"
assert_status "$(get_status "/api/admin/analytics" "${ADMIN_COOKIES}" "${ANALYTICS_BEFORE_JSON}")" "200" "Analytics before"
VIEWS_BEFORE="$(json_value "${ANALYTICS_BEFORE_JSON}" "data => (data.cardViewsPerUser.find((user) => user.email === 'user@example.com') || {}).totalViews")"
assert_status "$(curl -sS -A "runtime-verifier-${RUN_ID}" -H "x-forwarded-for: 203.0.113.$((RANDOM % 200 + 1))" -o "${WORK_DIR}/public-card.html" -w "%{http_code}" "${BASE_URL}/card/amina-green")" "200" "Public card page"
assert_status "$(get_status "/api/admin/analytics" "${ADMIN_COOKIES}" "${ANALYTICS_AFTER_JSON}")" "200" "Analytics after"
VIEWS_AFTER="$(json_value "${ANALYTICS_AFTER_JSON}" "data => (data.cardViewsPerUser.find((user) => user.email === 'user@example.com') || {}).totalViews")"
if (( VIEWS_AFTER < VIEWS_BEFORE + 1 )); then
  echo "Public card open did not increment analytics: before ${VIEWS_BEFORE}, after ${VIEWS_AFTER}." >&2
  exit 1
fi

assert_status "$(mutate "/api/users/${ADMIN_CREATED_ID}/block" "${ADMIN_COOKIES}")" "200" "Admin block"
login_status="$(login "${ADMIN_CREATED_EMAIL}" "Runtime123!" "${BLOCKED_COOKIES}")"
assert_not_status "$(get_status "/dashboard" "${BLOCKED_COOKIES}")" "200" "Blocked user dashboard"
assert_status "$(mutate "/api/users/${ADMIN_CREATED_ID}/unblock" "${ADMIN_COOKIES}")" "200" "Admin unblock"
assert_status "$(mutate "/api/users/${ADMIN_CREATED_ID}" "${ADMIN_COOKIES}" "DELETE")" "200" "Admin remove created user"
assert_status "$(mutate "/api/users/${REGISTER_ID}" "${ADMIN_COOKIES}" "DELETE")" "200" "Admin remove registered user"
assert_status "$(mutate "/api/users/${ADMIN_CREATED_ID}/qr" "${ADMIN_COOKIES}")" "409" "Removed user QR generation"
login_status="$(login "${ADMIN_CREATED_EMAIL}" "Runtime123!" "${REMOVED_COOKIES}")"
assert_not_status "$(get_status "/dashboard" "${REMOVED_COOKIES}")" "200" "Removed user dashboard"

node -e "console.log(JSON.stringify({ok:true,baseUrl:'${BASE_URL}',checked:['auth','admin permissions','user permissions','registration','profile editing','admin create/block/unblock/remove','upload validation','QR generation','public card','public API sanitization','analytics increment'],seededUserViewsBefore:Number('${VIEWS_BEFORE}'),seededUserViewsAfter:Number('${VIEWS_AFTER}')}, null, 2))"
