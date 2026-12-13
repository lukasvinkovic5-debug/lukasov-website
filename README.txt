LUKASOV WEBSITE

NA GITHUB: uploadaj index.html, tree-config.js i mapu games (Add file -> Upload files -> Commit).
Zatim Settings -> Pages -> main / root.

ZAJEDNICKI POPIS IMENA (svi vide sva imena, nitko ih ne moze obrisati):
1. Idi na console.firebase.google.com, prijavi se Google accountom, "Create a project".
2. Build -> Realtime Database -> Create database -> lokacija europe-west1 -> start in test mode.
3. Tab "Rules" -> zamijeni sve ovim i klikni Publish:

{
  "rules": {
    "names": {
      ".read": true,
      "$id": {
        ".write": "!data.exists() && newData.exists()",
        ".validate": "newData.hasChildren(['n','t']) && newData.child('n').isString() && newData.child('n').val().length >= 2 && newData.child('n').val().length <= 24"
      }
    }
  }
}

   (Ova pravila dopustaju samo DODAVANJE novih imena. Mijenjanje i brisanje preko stranice je blokirano.)
4. Kopiraj adresu baze (https://IME-default-rtdb....firebasedatabase.app).
5. Na GitHubu otvori tree-config.js, klikni olovku i upisi:
   window.TREE_DB = "https://IME-default-rtdb....firebasedatabase.app";
6. Commit. Sada svi koji udju upisuju ime na isti popis.
NAPOMENA: svatko s linkom moze dodati ime, pa se spam moze pojaviti. Ti jedini mozes brisati, u Firebase konzoli (Data tab).

BROJAC "SADA IGRA" (obavezno, inace se ne prikazuje)
Firebase -> Realtime Database -> Rules -> zamijeni cijelo ovim pa Publish:
{"rules":{"names":{".read":true,"$id":{".write":"!data.exists() && newData.exists()",".validate":"newData.hasChildren(['n','t']) && newData.child('n').isString() && newData.child('n').val().length >= 2 && newData.child('n').val().length <= 24"}},"online":{".read":true,"$id":{".write":true,".validate":"newData.isNumber()"}}}}

PREMIUM RACUN (zlatni vijci)
- Prihvati kolacice -> napravi racun (nadimak) -> proði Lukasov Maraton (40 levela) -> Premium + 50 vijaka.
- Vijci se skupljaju i u Maratonu (1 po levelu bez udarca, +2 za boss), Flappy Lukas (1 vijak na 15 bodova, max 3) i kvizu (2 za 10/10).
- Trgovina (klik na ⭐ gore ili "Premium" u navigaciji): teme stranice, znacke, Flappy skinovi i cheatovi, CroGTA cheatovi.
- Racun je lokalan u pregledniku; za drugi uredaj koristi "Prijenos" (kod racuna).


--- CHEATOVI U VISE IGARA (Premium) ---
Cheatovi se kupuju u Trgovini (kartica Trgovina u Lukasovom racunu) zlatnim vijcima, treba Premium.
U igri: pritisni F4 (ili klikni gumb gore na sredini) -> kartica "Moji cheatovi" -> Aktiviraj.
Igre s cheatovima: CroCraft, CroGTA, Flappy Lukas, CroGalebi, CroRibar, CroPlatformer, CroLegende 3D, CroDrift, CroGorje.
VAZNO: mapa je games/shared (bez podvlake). Mapa s podvlakom na pocetku se na GitHub Pages ne poslužuje.

--- MAX I FLEKAN (Premium sekcije) ---
Nove mape: games/maxjede, maxtrbuh, maxgleznjevi, maxmemory, maxzdjelica (Max) i
flekankrast, flekannos, flekanfuk, flekansoba, flekanbuca (Flekan), plus games/shared/pets.js
i games/shared/pets/ (slike max.jpg i flekan.jpg). Sve ide u GitHub zajedno s ostalim.
Igre su zakljucane za Premium racune; kad dobro odigras, dobijes 1 zlatni vijak.


--- ADMIN (Lukas_) + OBAVIJESTI + DAVANJE PREMIUMA ---
1) U Firebaseu: Realtime Database -> kartica Rules -> zamijeni SVE ovim i klikni Publish:
{"rules":{"names":{".read":true,"$id":{".write":"!data.exists() && newData.exists()",".validate":"newData.hasChildren(['n','t']) && newData.child('n').isString() && newData.child('n').val().length >= 2 && newData.child('n').val().length <= 24"}},"online":{".read":true,"$id":{".write":true,".validate":"newData.isNumber()"}},"admin":{".read":false,".write":false},"grants":{"$k":{".write":"newData.child('pw').val()===root.child('admin/pw').val()",".validate":"newData.hasChildren(['ok','pw']) && newData.child('ok').isBoolean()","ok":{".read":true}}},"announce":{".write":"newData.child('pw').val()===root.child('admin/pw').val()",".validate":"newData.hasChildren(['msg','t','pw'])","msg":{".read":true},"t":{".read":true}}}}
2) U kartici Data: klikni + pored korijena baze, upisi ime "admin", pa + pored njega, ime "pw", vrijednost = tvoja tajna lozinka (npr. neka duga). Spremi.
3) Na stranici udi s imenom Lukas_ (tocno tako). U izborniku se pojavi crveni "Admin". Klik -> upisi lozinku.
Tad uz svako ime u stablu imas zvjezdicu za davanje/micanje Premiuma i tab Obavijest.
