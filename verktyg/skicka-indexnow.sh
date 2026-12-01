#!/bin/sh
# Säger till Bing och andra sökmotorer (IndexNow) att en sida är ny eller ändrad.
# Kör först när sidan ligger ute på jomarketingsolutions.se.
# Så här: sh verktyg/skicka-indexnow.sh https://jomarketingsolutions.se/guider/sidans-adress
# Svaret 200 eller 202 betyder att adressen är mottagen.
NYCKEL=566aa7a98e33428fa7ed3f6c144856d2
ADRESS="${1:?Skriv sidans hela adress efter kommandot}"
curl -s -o /dev/null -w "Svar: %{http_code}\n" -G "https://api.indexnow.org/indexnow" \
  --data-urlencode "url=$ADRESS" --data-urlencode "key=$NYCKEL"
