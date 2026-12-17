// Baza słów. Format wpisu: "Słowo|Podpowiedź dla impostora".
// Podpowiedź to luźne skojarzenie, które pomaga impostorowi nie wpaść od razu.
window.CATEGORIES = [
  {
    id: 'food', name: 'Jedzenie', emoji: '🍕',
    words: [
      'Pizza|Włochy', 'Sushi|Ryż', 'Pierogi|Babcia', 'Hamburger|Fast food', 'Kebab|Noc',
      'Lody|Lato', 'Spaghetti|Sos', 'Rosół|Niedziela', 'Schabowy|Panierka', 'Naleśniki|Patelnia',
      'Popcorn|Kino', 'Czekolada|Kakao', 'Tort|Świeczki', 'Frytki|Ketchup', 'Jajecznica|Śniadanie',
      'Bigos|Kapusta', 'Pączek|Tłusty czwartek', 'Zapiekanka|Bułka', 'Żurek|Wielkanoc', 'Kanapka|Chleb',
      'Arbuz|Pestki', 'Banan|Skórka', 'Cebula|Łzy', 'Hot dog|Parówka', 'Gofry|Bita śmietana',
      'Sałatka|Majonez', 'Tacos|Meksyk', 'Kotlet mielony|Ziemniaki', 'Placki ziemniaczane|Tarka', 'Miód|Słoik'
    ]
  },
  {
    id: 'animals', name: 'Zwierzęta', emoji: '🦁',
    words: [
      'Lew|Grzywa', 'Pingwin|Lód', 'Żyrafa|Szyja', 'Słoń|Trąba', 'Kangur|Australia',
      'Delfin|Ocean', 'Rekin|Płetwa', 'Kot|Mruczenie', 'Pies|Smycz', 'Koń|Siodło',
      'Krowa|Mleko', 'Świnia|Błoto', 'Kura|Jajko', 'Wąż|Jad', 'Pająk|Sieć',
      'Pszczoła|Ul', 'Sowa|Noc', 'Małpa|Drzewo', 'Niedźwiedź|Zimowy sen', 'Wiewiórka|Orzechy',
      'Krokodyl|Rzeka', 'Zebra|Paski', 'Żółw|Skorupa', 'Bocian|Gniazdo', 'Jeż|Kolce',
      'Kameleon|Kolory', 'Papuga|Gadanie', 'Ośmiornica|Macki', 'Lis|Rudy', 'Wilk|Wycie'
    ]
  },
  {
    id: 'places', name: 'Miejsca', emoji: '🗺️',
    words: [
      'Szpital|Lekarz', 'Szkoła|Dzwonek', 'Lotnisko|Walizka', 'Plaża|Piasek', 'Kino|Bilet',
      'Biblioteka|Cisza', 'Siłownia|Ciężary', 'Zoo|Klatka', 'Kościół|Ławki', 'Restauracja|Kelner',
      'Basen|Ręcznik', 'Supermarket|Koszyk', 'Cmentarz|Znicze', 'Więzienie|Kraty', 'Dworzec|Peron',
      'Las|Grzyby', 'Stadion|Kibice', 'Muzeum|Eksponat', 'Bank|Sejf', 'Klub nocny|Parkiet',
      'Apteka|Recepta', 'Sauna|Pot', 'Kemping|Namiot', 'Salon fryzjerski|Nożyczki', 'Poczta|Kolejka',
      'Wesołe miasteczko|Karuzela', 'Stacja benzynowa|Dystrybutor', 'Zamek|Rycerz', 'Kosmos|Gwiazdy', 'Statek wycieczkowy|Rejs'
    ]
  },
  {
    id: 'jobs', name: 'Zawody', emoji: '👷',
    words: [
      'Lekarz|Fartuch', 'Strażak|Drabina', 'Policjant|Mundur', 'Nauczyciel|Kreda', 'Kucharz|Czapka',
      'Pilot|Chmury', 'Dentysta|Wiertło', 'Fryzjer|Grzebień', 'Listonosz|Torba', 'Programista|Kawa',
      'Hydraulik|Rury', 'Weterynarz|Zwierzęta', 'Kelner|Napiwek', 'Sędzia|Młotek', 'Aktor|Scena',
      'Piosenkarz|Mikrofon', 'Rolnik|Traktor', 'Mechanik|Klucz', 'Taksówkarz|Licznik', 'Ratownik|Gwizdek',
      'Astronauta|Rakieta', 'Żołnierz|Hełm', 'Fotograf|Obiektyw', 'Kasjer|Paragon', 'Piekarz|Mąka',
      'Detektyw|Lupa', 'Influencer|Obserwujący', 'Kominiarz|Szczęście', 'Magik|Kapelusz', 'Górnik|Węgiel'
    ]
  },
  {
    id: 'sport', name: 'Sport', emoji: '⚽',
    words: [
      'Piłka nożna|Bramka', 'Koszykówka|Kosz', 'Siatkówka|Siatka', 'Tenis|Rakieta', 'Pływanie|Basen',
      'Boks|Rękawice', 'Skoki narciarskie|Skocznia', 'Szachy|Król', 'Golf|Dołek', 'Kręgle|Kula',
      'Kolarstwo|Pedały', 'Maraton|Meta', 'Narciarstwo|Stok', 'Łyżwiarstwo|Lód', 'Hokej|Krążek',
      'Formuła 1|Opony', 'Żużel|Motocykl', 'Wspinaczka|Lina', 'Surfing|Fala', 'Joga|Mata',
      'Rzutki|Tarcza', 'Bilard|Kij', 'Ping-pong|Stół', 'Karate|Pas', 'Wędkarstwo|Haczyk',
      'Siłowanie na rękę|Łokieć', 'Paintball|Farba', 'Kajakarstwo|Wiosło', 'Łucznictwo|Strzała', 'Rugby|Jajo'
    ]
  },
  {
    id: 'home', name: 'Dom', emoji: '🏠',
    words: [
      'Lodówka|Zimno', 'Telewizor|Pilot', 'Pralka|Skarpetki', 'Łóżko|Kołdra', 'Prysznic|Woda',
      'Toaleta|Papier', 'Kanapa|Salon', 'Mikrofalówka|Odgrzewanie', 'Odkurzacz|Kurz', 'Żelazko|Koszula',
      'Lustro|Odbicie', 'Szafa|Ubrania', 'Czajnik|Herbata', 'Zegar|Czas', 'Lampa|Żarówka',
      'Dywan|Podłoga', 'Okno|Firanka', 'Klucze|Drzwi', 'Parasol|Deszcz', 'Szczoteczka do zębów|Pasta',
      'Widelec|Talerz', 'Świeczka|Ogień', 'Suszarka|Włosy', 'Poduszka|Sen', 'Kosz na śmieci|Worek',
      'Zmywarka|Naczynia', 'Kaloryfer|Ciepło', 'Wieszak|Kurtka', 'Budzik|Poranek', 'Ekspres do kawy|Kofeina'
    ]
  },
  {
    id: 'movies', name: 'Filmy i seriale', emoji: '🎬',
    words: [
      'Titanic|Góra lodowa', 'Harry Potter|Czarodziej', 'Shrek|Bagno', 'Gwiezdne wojny|Kosmos', 'Król Lew|Afryka',
      'Matrix|Pigułka', 'Avatar|Niebieski', 'Szybcy i wściekli|Samochody', 'Kevin sam w domu|Święta', 'Piraci z Karaibów|Statek',
      'Władca Pierścieni|Pierścień', 'Gra o tron|Smoki', 'Breaking Bad|Chemia', 'Stranger Things|Lata 80.', 'Spider-Man|Sieć',
      'Batman|Nietoperz', 'Jurassic Park|Dinozaury', 'Kraina lodu|Śnieg', 'Toy Story|Zabawki', 'Rocky|Boks',
      'Wiedźmin|Miecz', 'Squid Game|Gra', 'Simpsonowie|Żółty', 'Przyjaciele|Kawiarnia', 'Kiler|Pomyłka',
      'Miś|PRL', 'Ojciec chrzestny|Mafia', 'Pulp Fiction|Tańce', 'Gdzie jest Nemo|Rybka', 'Ranczo|Wieś'
    ]
  },
  {
    id: 'characters', name: 'Postacie', emoji: '🦸',
    words: [
      'Święty Mikołaj|Prezenty', 'Superman|Peleryna', 'Myszka Miki|Uszy', 'Kubuś Puchatek|Miód', 'Pinokio|Nos',
      'Kopciuszek|Pantofelek', 'Smerf|Niebieski', 'Kot w butach|Szpada', 'Drakula|Krew', 'Sherlock Holmes|Lupa',
      'James Bond|Agent', 'Hulk|Zielony', 'Kaczor Donald|Kaczka', 'Bolek i Lolek|Bajka', 'Smok Wawelski|Kraków',
      'Zorro|Maska', 'Tarzan|Dżungla', 'Królewna Śnieżka|Jabłko', 'Kapitan Ameryka|Tarcza', 'Joker|Uśmiech',
      'Gandalf|Laska', 'Baba Jaga|Chatka', 'Dory|Pamięć', 'Czerwony Kapturek|Wilk', 'Frankenstein|Potwór',
      'Robin Hood|Łuk', 'Pippi Pończoszanka|Warkocze', 'Reksio|Pies', 'Iron Man|Zbroja', 'Wonder Woman|Lasso'
    ]
  },
  {
    id: 'transport', name: 'Transport', emoji: '🚗',
    words: [
      'Samochód|Kierownica', 'Samolot|Skrzydła', 'Pociąg|Tory', 'Statek|Kotwica', 'Rower|Łańcuch',
      'Motocykl|Kask', 'Autobus|Przystanek', 'Tramwaj|Szyny', 'Helikopter|Śmigło', 'Rakieta|Odliczanie',
      'Hulajnoga|Elektryczna', 'Taksówka|Kurs', 'Metro|Podziemie', 'Łódź podwodna|Peryskop', 'Balon|Kosz',
      'Karetka|Syrena', 'Traktor|Pole', 'Ciężarówka|Naczepa', 'Jacht|Żagiel', 'Sanie|Renifery',
      'Deskorolka|Triki', 'Gondola|Wenecja', 'Wóz strażacki|Drabina', 'Limuzyna|Gwiazda', 'Kolejka górska|Pętla',
      'Wielbłąd|Pustynia', 'Kajak|Wiosło', 'Quad|Błoto', 'Prom|Morze', 'Wyciąg narciarski|Stok'
    ]
  },
  {
    id: 'nature', name: 'Natura', emoji: '🌋',
    words: [
      'Wulkan|Lawa', 'Tęcza|Kolory', 'Burza|Pioruny', 'Śnieg|Bałwan', 'Pustynia|Piasek',
      'Wodospad|Szum', 'Jezioro|Kajak', 'Góry|Szczyt', 'Księżyc|Noc', 'Słońce|Upał',
      'Wyspa|Palma', 'Jaskinia|Nietoperze', 'Dżungla|Liany', 'Tornado|Wiatr', 'Ocean|Fale',
      'Kaktus|Kolce', 'Grzyb|Kapelusz', 'Róża|Walentynki', 'Dąb|Żołędzie', 'Bursztyn|Bałtyk',
      'Lodowiec|Topnienie', 'Trzęsienie ziemi|Wstrząsy', 'Meteoryt|Krater', 'Zorza polarna|Północ', 'Mgła|Widoczność',
      'Rafa koralowa|Nurkowanie', 'Gejzer|Para', 'Bagno|Komary', 'Kometa|Ogon', 'Zaćmienie|Ciemność'
    ]
  },
  {
    id: 'party', name: 'Impreza', emoji: '🍻',
    words: [
      'Wódka|Kieliszek', 'Piwo|Pianka', 'Karaoke|Mikrofon', 'Kac|Poranek', 'Taniec|Parkiet',
      'Wesele|Oczepiny', 'Sylwester|Fajerwerki', 'Urodziny|Tort', 'Beer pong|Kubki', 'Szampan|Korek',
      'DJ|Muzyka', 'Selfie|Telefon', 'Toast|Przemowa', 'Kebab o 3 w nocy|Głód', 'Taksówka do domu|Powrót',
      'Prawda czy wyzwanie|Pytania', 'Grill|Kiełbaski', 'Domówka|Sąsiedzi', 'Disco polo|Remiza', 'Drink z palemką|Wakacje',
      'Shot|Cytryna', 'Bramkarz|Wejście', 'Barman|Lada', 'Twister|Kolory', 'Konfetti|Papier',
      'Kalambury|Pokazywanie', 'Wieczór kawalerski|Przyjaciele', 'After|Świt', 'Butelka|Kręcenie', 'Kolejka|Bar'
    ]
  },
  {
    id: 'poland', name: 'Polska', emoji: '🇵🇱',
    words: [
      'Kraków|Smok', 'Warszawa|Syrenka', 'Gdańsk|Port', 'Zakopane|Góry', 'Bałtyk|Mewa',
      'Wisła|Rzeka', 'Kopernik|Planety', 'Chopin|Fortepian', 'Pierogi ruskie|Ziemniaki', 'Oscypek|Owca',
      'Polonez|Taniec', 'Maluch|Fiat', 'Żubr|Puszcza', 'Śmigus-dyngus|Woda', 'Wigilia|Opłatek',
      'Andrzejki|Wosk', 'Mazury|Jeziora', 'PKP|Opóźnienie', 'Bar mleczny|Obiad', 'Kiełbasa|Grill',
      'Pałac Kultury|Wieża', 'Hel|Półwysep', 'Wieliczka|Sól', 'Malbork|Krzyżacy', 'Kremówka|Wadowice',
      'Rogal świętomarciński|Poznań', 'Ogórki kiszone|Słoik', 'Pan Tadeusz|Szkoła', 'Wawel|Zamek', 'Morskie Oko|Szlak'
    ]
  },
  {
    id: 'tech', name: 'Technologia', emoji: '💻',
    words: [
      'Smartfon|Ekran', 'Laptop|Klawiatura', 'Wi-Fi|Router', 'Instagram|Zdjęcia', 'TikTok|Filmiki',
      'YouTube|Subskrypcja', 'Konsola|Pad', 'Słuchawki|Uszy', 'Drukarka|Papier', 'Robot|Metal',
      'Sztuczna inteligencja|Czat', 'Bluetooth|Parowanie', 'Ładowarka|Kabel', 'Dron|Latanie', 'Smartwatch|Nadgarstek',
      'Mem|Śmieszne', 'Emoji|Buźka', 'Netflix|Seriale', 'Powerbank|Bateria', 'Kamera|Nagrywanie',
      'Myszka|Kliknięcie', 'Pendrive|Pliki', 'GPS|Mapa', 'Gogle VR|Wirtualny świat', 'Selfie stick|Wakacje',
      'Kod QR|Skanowanie', 'Hasło|Bezpieczeństwo', 'Wirus komputerowy|Antywirus', 'Aplikacja randkowa|Przesuwanie', 'Bitcoin|Kryptowaluta'
    ]
  },
  {
    id: 'music', name: 'Muzyka', emoji: '🎸',
    words: [
      'Gitara|Struny', 'Perkusja|Pałeczki', 'Pianino|Klawisze', 'Skrzypce|Smyczek', 'Trąbka|Dęcie',
      'Flet|Dziurki', 'Saksofon|Jazz', 'Akordeon|Miech', 'Harmonijka|Usta', 'Mikrofon|Głos',
      'Koncert|Scena', 'Opera|Śpiew', 'Rap|Rymy', 'Rock|Gitara elektryczna', 'Disco|Kula',
      'Orkiestra|Dyrygent', 'Chór|Głosy', 'Festiwal|Namioty', 'Gramofon|Winyl', 'Dzwonki|Święta',
      'Tamburyn|Brzęk', 'Kołysanka|Dziecko', 'Hymn|Stadion', 'Teledysk|Kamera', 'Bęben|Rytm',
      'Metronom|Tempo', 'Harfa|Anioł', 'Ukulele|Hawaje', 'Nuty|Pięciolinia', 'Wiolonczela|Smyczek'
    ]
  },
  {
    id: 'objects', name: 'Przedmioty', emoji: '🎒',
    words: [
      'Plecak|Szkoła', 'Okulary|Wzrok', 'Portfel|Pieniądze', 'Długopis|Pisanie', 'Nożyczki|Cięcie',
      'Latarka|Ciemność', 'Kompas|Północ', 'Lornetka|Widok', 'Młotek|Gwóźdź', 'Taśma klejąca|Naprawa',
      'Zapalniczka|Ogień', 'Pierścionek|Zaręczyny', 'Korona|Król', 'Walizka|Podróż', 'Mapa|Skarb',
      'Kostka do gry|Szczęście', 'Karty do gry|Poker', 'Piłka|Kopanie', 'Puzzle|Układanie', 'Lizak|Słodkie',
      'Gumka do mazania|Błąd', 'Smycz|Spacer', 'Kask|Głowa', 'Ręcznik|Plaża', 'Termos|Herbata',
      'Lupa|Powiększenie', 'Klepsydra|Piasek', 'Pędzel|Farba', 'Tarcza|Rycerz', 'Mydło|Piana'
    ]
  }
];
