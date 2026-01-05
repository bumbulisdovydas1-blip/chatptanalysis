# ALT:V Prop Placer Resource

## 📦 Įdiegimas

### 1. Nukopijuokite failus
Nukopijuokite visą `prop-placer` aplanką į jūsų serverio `resources` direktoriją:
```
altv-server/
└── resources/
    └── prop-placer/
        ├── resource.toml
        ├── client.js
        └── html/
            └── index.html
```

### 2. Aktyvuokite resursą
Atidarykite `server.toml` failą ir pridėkite resursą prie sąrašo:
```toml
resources = [
    'prop-placer'
]
```

### 3. Paleiskite serverį
Paleiskite arba restartinkite ALT:V serverį.

## 🎮 Kaip naudotis

### Atidaryti meniu
- Spauskite **F5** klavišą

### Paieška
- Įveskite objekto pavadinimą arba hash paieškos laukelyje

### Pasirinkti objektą
- Spustelėkite ant objekto sąraše

### Dėjimo valdymas (kai ghost objektas aktyvus)
- **W/S** - Artinti/Tolinti objektą
- **R** - Įjungti/išjungti rotacijos režimą
- **A/D** - Sukti kairėn/dešinėn (Z ašis) [tik rotacijos režimu]
- **Q/Z** - Pakreipti aukštyn/žemyn (X ašis) [tik rotacijos režimu]
- **Enter** - Padėti objektą
- **ESC** - Atšaukti dėjimą

## 🔧 Funkcijos

✅ Ghost preview su alpha kanalu
✅ Raycast pozicionavimas (seka pelės žymeklį)
✅ 3D rotacija (X, Y, Z ašys)
✅ Artinimas/Tolinimas
✅ Realaus laiko paieška
✅ Gražus UI su animacijomis
✅ Lietuviška sąsaja

## 📝 Propsų pridėjimas

Norėdami pridėti daugiau propsų, redaguokite `client.js` faile `generatePropsList()` funkciją:

```javascript
function generatePropsList() {
    return [
        { name: 'Jūsų Props Pavadinimas', hash: 'prop_hash_name' },
        // Pridėkite daugiau čia...
    ];
}
```

Propsų hash galite rasti:
- https://gtahash.ru/
- https://forge.plebmasters.de/objects

## 🐛 Troubleshooting

### Meniu neatsidaro
- Patikrinkite ar resursas aktyvuotas `server.toml`
- Patikrinkite console ar yra klaidų
- Įsitikinkite kad F5 klavišas nėra naudojamas kitam resursui

### Ghost objektas nematomas
- Patikrinkite ar modelio hash teisingas
- Kai kurie modeliai turi būti iš anksto užkrauti

### Objektas nepadedamas
- Spauskite **Enter** klavišą
- Įsitikinkite kad esate rotacijos režime (spauskite R)

## 📌 Pastabos

- Šis resource'as nenaudoja duomenų bazės - objektai neliks po serverio restart
- Jei norite išsaugoti objektus, reikia pridėti MySQL/MongoDB integraciją
- Propsai bus "frozen" (užšaldyti vietoje) po padėjimo

## 🚀 Būsimi patobulinimai

Galite pridėti:
- [ ] Duomenų bazės integraciją (MySQL)
- [ ] Objektų redagavimą
- [ ] Objektų trynimą
- [ ] Props grupių išsaugojimą
- [ ] Koordinačių export/import
- [ ] Daugiau propsų kategorijų
- [ ] Props bibliotekos importavimą iš gtahash.ru API

## 📄 Licencija

Laisvas naudojimui. Modifikuokite kaip norite!

---
**Sukurta naudojant ALT:V JavaScript Module**
