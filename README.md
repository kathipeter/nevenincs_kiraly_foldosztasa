# Nevenincs király földosztása

Kathi Péter

Élő játék https://kathipeter.github.io/nevenincs_kiraly_foldosztasa/

## Leírás

A program egy böngészőben futtatható logikai játék (Nurikabe alapú feladvány), amelyben a játékos feladata, hogy egy adott játéktáblán lévő házak köré a rajtuk szereplő számnak megfelelő méretű, összefüggő birtokokat alakítson ki. A különböző házakhoz tartozó birtokok nem érhetnek össze, azokat falakkal kell elválasztani egymástól. A játékszabályok értelmében az összes felhúzott falnak egyetlen összefüggő hálózatot kell alkotnia, és sehol sem alakulhat ki 2x2-es faltömb. A játék három különböző nehézségi szintet, mentési és visszatöltési lehetőséget, valamint nehézségi szintenkénti ranglistát biztosít.

## Program tervezete

A webalkalmazást tiszta HTML5, CSS3 és natív JavaScript (ES6+) technológiákkal valósítottam meg külső keretrendszerek használata nélkül. A játéktábla állapotát kétdimenziós tömbökben reprezentálom, ahol a pozitív számok a házak értékét, a `0` az üres mezőt, a `-1` a falat, a `-2` pedig a játékos által birtokként megjelölt területet jelöli.

A szabályok valós idejű ellenőrzéséhez és a győzelmi feltételek vizsgálatához szélességi keresést (BFS) alkalmaztam. Ez az algoritmus felel azért, hogy felismerje az összefüggő birtokokat, ellenőrizze azok méretét, kiszűrje a több házat tartalmazó területeket, valamint megvizsgálja a falak folytonosságát. A játékállások és a ranglista perzisztens tárolásához a böngésző `localStorage` felületét használtam fel.

## Főbb funkciók és felépítés

* **Főmenü és navigáció (`index.html`, `index.js`):** Egyoldalas (SPA-szerű) megjelenítés, amely dinamikusan váltogatja a kezdőképernyőt, az új játék indítását, a mentett játékok listáját, a ranglistát és a játékszabályokat.

* **Nehézségi szintek:**

  * *Könnyű:* 5x5-ös játéktábla

  * *Közepes:* 7x7-es játéktábla

  * *Nehéz:* 10x10-es játéktábla

* **Irányítás (`setupGridEvents`):**

  * *Bal egérgomb (kattintás vagy húzás):* Fal építése vagy elbontása.

  * *Jobb egérgomb:* Birtok területének megjelölése (sárga kerettel) vagy a jelölés törlése.

* **Valós idejű hibajelzés (`checkBoard`):** A szabálytalan lépéseket (például 2x2-es faltömb, túl nagyra növesztett birtok, két ház összekötése vagy túl kicsire bezárt terület) a program azonnal piros szaggatott kerettel jelzi a táblán.

* **Mentés és Ranglista:** A folyamatban lévő játékok elmenthetők a játékos nevével, a tábla aktuális állásával és az eltelt idővel együtt. Győzelem esetén az eredmény automatikusan bekerül az adott nehézségi szint ranglistájába időeredmény szerint rendezve, a kapcsolódó félbehagyott mentés pedig törlődik.

## Tesztelési terv

| Teszteset rövid leírása | Teszt bemenet / Művelet | Elvárt kimenet | 
| ----- | ----- | ----- | 
| Új játék indítása hiányzó adatokkal | Üres névmező vagy ki nem választott nehézség esetén kattintás a *Játék indítása* gombra | A játék nem indul el, a beviteli mező figyelmeztető placeholder szöveget kap | 
| Új játék indítása helyes adatokkal | Név megadása, *Könnyű* szint kiválasztása, indítás | Megjelenik az 5x5-ös pálya a házakkal, elindul a másodpercalapú időmérő | 
| Fal építése és húzása | Bal egérgomb nyomva tartása és húzása üres mezők felett | Az érintett mezők fallá alakulnak, a házak mezői változatlanok maradnak | 
| Birtok megjelölése | Jobb egérgombos kattintás egy üres mezőn | A mező sárga szegélyt kap (birtok jelölés), ismételt kattintásra eltűnik | 
| Szabálytalan 2x2-es faltömb | Négy fal elhelyezése egy 2x2-es négyzetben | A négy falmező piros szaggatott kerettel és halványítva jelenik meg | 
| Két ház összekötése egy birtokba | Két ház közötti terület birtokként való megjelölése | A teljes összefüggő terület piros szaggatott kerettel hibát jelez | 
| Játék mentése és visszatöltése | Kattintás a *Játék mentése* gombra, kilépés, majd a mentés kiválasztása a *Játék betöltése* menüben | A pálya pontosan a mentett állapottal és az akkori idővel töltődik vissza | 
| Pálya sikeres teljesítése | Minden birtok helyes kialakítása, összefüggő falrendszer 2x2-es blokkok nélkül | Megjelenik a győzelmi üzenet, leáll az óra, az eredmény bekerül a ranglistába |
