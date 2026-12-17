#!/usr/bin/env bash
# API smoke test: access rules + validation, against a running server.
# Usage: bash scripts/smoke.sh [base_url]   (default http://localhost:3000)
B=${1:-http://localhost:3000}; T=$(mktemp -d); pass=0; failn=0
as() { local u=$1; shift; [ -f "$T/$u" ] || curl -s -c "$T/$u" -X POST "$B/api/session" -H 'content-type: application/json' -d "{\"userId\":\"$u\"}" >/dev/null; curl -s -b "$T/$u" -w '\n%{http_code}' -H 'content-type: application/json' "$@"; }
check() { local name=$1 want=$2 got=$3; if [ "$got" = "$want" ]; then pass=$((pass+1)); echo "  ok   $name ($got)"; else failn=$((failn+1)); echo "  FAIL $name: want $want got $got"; fi; }
code() { tail -n1; }
DEMO=00000000-0000-4000-8000-000000000001

echo "Access on demo doc (owner Alice, shared with Bob)"
check "alice reads"          200 "$(as alice "$B/api/documents/$DEMO" | code)"
check "bob reads (shared)"   200 "$(as bob   "$B/api/documents/$DEMO" | code)"
check "carol reads"          403 "$(as carol "$B/api/documents/$DEMO" | code)"
check "carol writes"         403 "$(as carol -X PATCH "$B/api/documents/$DEMO" -d '{"title":"hacked"}' | code)"
check "bob shares"           403 "$(as bob   -X POST "$B/api/documents/$DEMO/shares" -d '{"userId":"carol"}' | code)"
check "bob deletes"          403 "$(as bob   -X DELETE "$B/api/documents/$DEMO" | code)"
check "unknown doc"          404 "$(as alice "$B/api/documents/11111111-1111-4111-8111-111111111111" | code)"
check "bad doc id"           400 "$(as alice "$B/api/documents/not-a-uuid" | code)"

echo "Lifecycle: create, edit, share, unshare, delete"
R=$(as carol -X POST "$B/api/documents" -d '{"title":"Smoke test doc"}'); ID=$(echo "$R" | head -n1 | grep -o '[0-9a-f-]\{36\}')
check "carol creates"        201 "$(echo "$R" | code)"
check "empty title rejected" 400 "$(as carol -X POST "$B/api/documents" -d '{"title":"   "}' | code)"
check "carol renames"        200 "$(as carol -X PATCH "$B/api/documents/$ID" -d '{"title":"Smoke renamed"}' | code)"
check "carol saves content"  200 "$(as carol -X PATCH "$B/api/documents/$ID" -d '{"content":{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","marks":[{"type":"bold"}],"text":"hi"}]}]}}' | code)"
check "bad content rejected" 400 "$(as carol -X PATCH "$B/api/documents/$ID" -d '{"content":{"type":"nope"}}' | code)"
check "alice blocked"        403 "$(as alice "$B/api/documents/$ID" | code)"
check "carol shares w/ alice" 200 "$(as carol -X POST "$B/api/documents/$ID/shares" -d '{"userId":"alice"}' | code)"
check "share twice rejected" 400 "$(as carol -X POST "$B/api/documents/$ID/shares" -d '{"userId":"alice"}' | code)"
check "share w/ self rejected" 400 "$(as carol -X POST "$B/api/documents/$ID/shares" -d '{"userId":"carol"}' | code)"
check "share w/ unknown"     400 "$(as carol -X POST "$B/api/documents/$ID/shares" -d '{"userId":"mallory"}' | code)"
check "alice now reads"      200 "$(as alice "$B/api/documents/$ID" | code)"
check "bold survived"        1   "$(as alice "$B/api/documents/$ID" | head -n1 | grep -c '"bold"')"
check "in alice's shared list" 1 "$(as alice "$B/api/documents" | head -n1 | grep -o '"shared":.*' | grep -c "$ID")"
check "carol unshares"       200 "$(as carol -X DELETE "$B/api/documents/$ID/shares" -d '{"userId":"alice"}' | code)"
check "unshare again rejected" 400 "$(as carol -X DELETE "$B/api/documents/$ID/shares" -d '{"userId":"alice"}' | code)"
check "alice blocked again"  403 "$(as alice "$B/api/documents/$ID" | code)"
check "carol deletes"        204 "$(as carol -X DELETE "$B/api/documents/$ID" | code)"
check "gone after delete"    404 "$(as carol "$B/api/documents/$ID" | code)"

echo "Upload (.txt / .md / .docx)"
DIR=$(cd "$(dirname "$0")/.." && pwd)
up() { as "$1" "$B/api/session" >/dev/null; curl -s -b "$T/$1" -w '\n%{http_code}' -X POST "$B/api/import" -F "file=@$2"; }
R=$(up bob "$DIR/samples/project-brief.md"); MD=$(echo "$R" | head -n1 | grep -o '[0-9a-f-]\{36\}')
check "import .md"           201 "$(echo "$R" | code)"
check ".md title from H1"    1   "$(echo "$R" | head -n1 | grep -c 'Project brief: Q1 launch')"
check ".md keeps bold+lists" 1   "$(as bob "$B/api/documents/$MD" | head -n1 | grep -c '"bold".*"bulletList".*"orderedList"')"
R=$(up bob "$DIR/samples/meeting-notes.txt"); TX=$(echo "$R" | head -n1 | grep -o '[0-9a-f-]\{36\}')
check "import .txt"          201 "$(echo "$R" | code)"
check "imported doc owned by bob" 403 "$(as alice "$B/api/documents/$TX" | code)"
R=$(up bob "$DIR/samples/quarterly-report.docx"); DX=$(echo "$R" | head -n1 | grep -o '[0-9a-f-]\{36\}')
check "import .docx"         201 "$(echo "$R" | code)"
check ".docx keeps underline" 1  "$(as bob "$B/api/documents/$DX" | head -n1 | grep -c '"underline"')"
printf 'not a zip' > "$T/fake.docx"
check "reject fake .docx"    400 "$(up bob "$T/fake.docx" | code)"
as bob -X DELETE "$B/api/documents/$DX" >/dev/null
printf '%%PDF-1.4' > "$T/report.pdf"; : > "$T/empty.txt"; head -c 1000001 /dev/zero | tr '\0' 'a' > "$T/big.txt"
check "reject .pdf"          400 "$(up bob "$T/report.pdf" | code)"
check "reject empty"         400 "$(up bob "$T/empty.txt" | code)"
check "reject >1MB"          400 "$(up bob "$T/big.txt" | code)"
as bob -X DELETE "$B/api/documents/$MD" >/dev/null; as bob -X DELETE "$B/api/documents/$TX" >/dev/null

rm -rf "$T"; echo "$pass passed, $failn failed"; [ $failn -eq 0 ]
