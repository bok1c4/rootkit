# usage: poruka.sh LOGFILE  -> prepends the exact dispatch message to the log file
f="$1"; tmp=$(mktemp)
{ echo "> Poruka poslata podagentu (doslovno): \"Project folder: C:/Users/guestinthisbitch/Desktop/Faks/4 godina/Sve/interakcija covek-racunar/Projekat. Your complete instructions are in the file $f in that folder. Read it fully and follow it exactly.\""; echo "> Ispod je sadržaj tog fajla, takođe doslovno."; echo; cat "$f"; } > "$tmp" && mv "$tmp" "$f"
