# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux, 2026-12-13). Pebblepond Curl har bara en variant.
#   . ios-linux/variant.sh [pebblepond]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-pebblepond}
case "$VARIANT" in
  pebblepond) APPNAMN=PebblepondCurl; BUNDLE=io.eightbitcat.pebblepondcurl; APPID=6846837323; NAMN="Pebblepond Curl"; SCHEMA=pebblepond ;;
  *) echo "okänd variant «$VARIANT» (pebblepond)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
