# Typsnitt: källor och licenser

## archivo-extrabold-italic-latin.woff2

- **Typsnitt:** Archivo Italic (Omnibus-Type), används som rubriktypsnitt på startsidan (`'JO Rubrik'` i assets/lugn.css).
- **Licens:** SIL Open Font License 1.1. Licenstexten ligger bredvid: `OFL.txt`.
- **Källa:** Google Fonts officiella repo, `ofl/archivo/Archivo-Italic[wdth,wght].ttf` och `ofl/archivo/OFL.txt`
  (https://github.com/google/fonts/tree/main/ofl/archivo). Typsnittets eget repo: https://github.com/Omnibus-Type/Archivo
- **Hämtad:** 2026-11-30.
- **Vad som är gjort med filen:** den variabla filen är låst till en enda snitt, vikt 800 (ExtraBold) och bredd 90,
  med `fonttools varLib.instancer`. Sedan är den beskuren till latinska tecken (U+0020-007E, U+00A0-00FF med å ä ö Å Ä Ö,
  U+0131, U+0152-0153, citattecken U+2018-201E, U+2022, U+2026, U+20AC, U+2122, U+2212) med `pyftsubset`
  och sparad som woff2. Storlek cirka 13 kB.
- **Namn:** OFL tillåter ändrade versioner. Archivo har inget reserverat fontnamn (copyrightraden i OFL.txt nämner inget).
  I sajtens CSS heter typsnittet `JO Rubrik`.

Övriga typsnitt i mappen (Geist, Inter, Space Grotesk, IBM Plex Mono) fanns i projektet sedan tidigare.
