/* Lokalny zestaw słowników i pomocy językowych Koali. Bez usług AI i API. */
import { detectQuestionLanguage, LANGUAGE_PROFILES } from "./languages.mjs";

const fold = value => String(value || "")
  .toLocaleLowerCase("pl-PL")
  .replace(/ł/g, "l")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^\p{L}\p{N}]+/gu, " ")
  .trim();

const LANGUAGE_NAMES = {
  pl: "polski", en: "angielski", de: "niemiecki", es: "hiszpański", fr: "francuski",
  it: "włoski", pt: "portugalski", ru: "rosyjski", uk: "ukraiński", cs: "czeski", sk: "słowacki"
};
const LANGUAGE_PROFILE_NAMES = Object.fromEntries(LANGUAGE_PROFILES.map(({ code, label }) => [code, label]));

function displayLanguageName(code) {
  return LANGUAGE_NAMES[code] || LANGUAGE_PROFILE_NAMES[code] || code;
}

const LANGUAGE_ALIASES = {
  pl: "polski|polsku|polish", en: "angielski|angielsku|angielsky|english", de: "niemiecki|niemiecku|deutsch|german",
  es: "hiszpański|hiszpańsku|español|spanish", fr: "francuski|francusku|français|french",
  it: "włoski|włosku|italiano|italian", pt: "portugalski|portugalsku|português|portuguese",
  ru: "rosyjski|rosyjsku|русский|russian", uk: "ukraiński|ukraińsku|українська|ukrainian",
  cs: "czeski|czesku|čeština|czech", sk: "słowacki|słowacku|slovenčina|slovak",
  nl: "niderlandzki|niderlandzku|holenderski|holendersku|nederlands|dutch",
  sv: "szwedzki|szwedzku|svenska|swedish", da: "duński|duńsku|dansk|danish",
  no: "norweski|norwesku|norsk|norwegian", fi: "fiński|fińsku|suomi|finnish",
  ro: "rumuński|rumuńsku|română|romanian", hu: "węgierski|węgiersku|magyar|hungarian",
  tr: "turecki|turecku|türkçe|turkish", el: "grecki|grecku|ελληνικά|greek",
  ja: "japoński|japońsku|日本語|japanese", zh: "chiński|chińsku|中文|chinese",
  ko: "koreański|koreańsku|한국어|korean", ar: "arabski|arabsku|العربية|arabic",
  hi: "hindi|हिन्दी", he: "hebrajski|hebrajsku|עברית|hebrew", id: "indonezyjski|indonezyjsku|indonesia|indonesian",
  vi: "wietnamski|wietnamsku|tiếng việt|vietnamese", bn: "bengalski|bengalsku|বাংলা|bengali",
  sw: "suahili|kiswahili|swahili", cy: "walijski|walijsku|cymraeg|welsh",
  hr: "chorwacki|chorwacku|hrvatski|croatian", sr: "serbski|serbsku|српски|serbian",
  bg: "bułgarski|bułgarsku|български|bulgarian"
};

Object.assign(LANGUAGE_ALIASES, {
  fa: "perski|persku|farsi|persian|فارسی", ur: "urdu|اردو", th: "tajski|tajsku|thai|ไทย",
  af: "afrikaans", sq: "albański|albańsku|albanian|shqip", az: "azerski|azersku|azerbaijani|azərbaycan dili",
  eu: "baskijski|baskijsku|basque|euskara", be: "białoruski|białorusku|belarusian|беларуская",
  bs: "bośniacki|bośniacku|bosnian|bosanski", ca: "kataloński|katalońsku|catalan|català",
  et: "estoński|estońsku|estonian|eesti", fil: "filipiński|filipińsku|filipino|tagalog",
  gl: "galicyjski|galicyjsku|galician|galego", ka: "gruziński|gruzińsku|georgian|ქართული",
  gu: "gudźarati|gujarati|ગુજરાતી", is: "islandzki|islandzku|icelandic|íslenska",
  ga: "irlandzki|irlandzku|irish|gaeilge", kk: "kazachski|kazachsku|kazakh|қазақша",
  kn: "kannada|ಕನ್ನಡ", km: "khmerski|khmersku|khmer|ខ្មែរ", lo: "laotański|laotańsku|lao|ລາວ",
  lv: "łotewski|łotewsku|latvian|latviešu", lt: "litewski|litewsku|lithuanian|lietuvių",
  mk: "macedoński|macedońsku|macedonian|македонски", ms: "malajski|malajsku|malay|bahasa melayu",
  ml: "malajalam|malayalam|മലയാളം", mn: "mongolski|mongolsku|mongolian|монгол",
  ne: "nepalski|nepalsku|nepali|नेपाली", pa: "pendżabski|pendżabsku|punjabi|ਪੰਜਾਬੀ",
  ps: "paszto|pashto|پښتو", si: "syngaleski|syngalesku|sinhala|සිංහල",
  sl: "słoweński|słoweńsku|slovenian|slovenščina", so: "somalijski|somalijsku|somali|soomaali",
  ta: "tamilski|tamil|தமிழ்", te: "telugu|తెలుగు", uz: "uzbecki|uzbecku|uzbek|oʻzbekcha",
  yo: "joruba|yoruba|yorùbá", zu: "zuluski|zulusku|zulu|isizulu",
  am: "amharski|amharsku|amharic|አማርኛ", hy: "armeński|armeńsku|armenian|հայերեն",
  my: "birmański|birmańsku|burmese|မြန်မာဘာသာ"
});

// Jedna pozycja zawiera odpowiedniki w kilku językach, dzięki czemu ten sam
// słownik obsługuje pytania polsko-angielskie i między innymi wymienionymi językami.
const WORDS = [
  { pl: "cześć", en: "hello; hi", de: "Hallo", es: "hola", fr: "salut; bonjour", it: "ciao", pt: "olá", ru: "привет", uk: "привіт", cs: "ahoj", sk: "ahoj" },
  { pl: "dzień dobry", en: "good morning; good day", de: "Guten Morgen; Guten Tag", es: "buenos días", fr: "bonjour", it: "buongiorno", pt: "bom dia", ru: "доброе утро", uk: "добрий день", cs: "dobrý den", sk: "dobrý deň" },
  { pl: "do widzenia", en: "goodbye; see you", de: "Auf Wiedersehen", es: "adiós", fr: "au revoir", it: "arrivederci", pt: "adeus", ru: "до свидания", uk: "до побачення", cs: "na shledanou", sk: "dovidenia" },
  { pl: "dziękuję", en: "thank you; thanks", de: "Danke", es: "gracias", fr: "merci", it: "grazie", pt: "obrigado; obrigada", ru: "спасибо", uk: "дякую", cs: "děkuji", sk: "ďakujem" },
  { pl: "proszę", en: "please; you’re welcome", de: "Bitte", es: "por favor", fr: "s’il vous plaît", it: "per favore", pt: "por favor", ru: "пожалуйста", uk: "будь ласка", cs: "prosím", sk: "prosím" },
  { pl: "szkoła", en: "school", de: "Schule", es: "escuela", fr: "école", it: "scuola", pt: "escola", ru: "школа", uk: "школа", cs: "škola", sk: "škola" },
  { pl: "dom", en: "house; home", de: "Haus; Zuhause", es: "casa; hogar", fr: "maison; foyer", it: "casa", pt: "casa", ru: "дом", uk: "дім", cs: "dům", sk: "dom" },
  { pl: "kot", en: "cat", de: "Katze", es: "gato", fr: "chat", it: "gatto", pt: "gato", ru: "кошка", uk: "кіт", cs: "kočka", sk: "mačka" },
  { pl: "pies", en: "dog", de: "Hund", es: "perro", fr: "chien", it: "cane", pt: "cão", ru: "собака", uk: "собака", cs: "pes", sk: "pes" },
  { pl: "rodzina", en: "family", de: "Familie", es: "familia", fr: "famille", it: "famiglia", pt: "família", ru: "семья", uk: "сім'я", cs: "rodina", sk: "rodina" },
  { pl: "dzień", en: "day", de: "Tag", es: "día", fr: "jour", it: "giorno", pt: "dia", ru: "день", uk: "день", cs: "den", sk: "deň" },
  { pl: "noc", en: "night", de: "Nacht", es: "noche", fr: "nuit", it: "notte", pt: "noite", ru: "ночь", uk: "ніч", cs: "noc", sk: "noc" },
  { pl: "jedzenie", en: "food", de: "Essen", es: "comida", fr: "nourriture", it: "cibo", pt: "comida", ru: "еда", uk: "їжа", cs: "jídlo", sk: "jedlo" },
  { pl: "jabłko", en: "apple", de: "Apfel", es: "manzana", fr: "pomme", it: "mela", pt: "maçã", ru: "яблоко", uk: "яблуко", cs: "jablko", sk: "jablko" },
  { pl: "chleb", en: "bread", de: "Brot", es: "pan", fr: "pain", it: "pane", pt: "pão", ru: "хлеб", uk: "хліб", cs: "chléb", sk: "chlieb" },
  { pl: "miasto", en: "city; town", de: "Stadt", es: "ciudad", fr: "ville", it: "città", pt: "cidade", ru: "город", uk: "місто", cs: "město", sk: "mesto" },
  { pl: "morze", en: "sea", de: "Meer", es: "mar", fr: "mer", it: "mare", pt: "mar", ru: "море", uk: "море", cs: "moře", sk: "more" },
  { pl: "las", en: "forest", de: "Wald", es: "bosque", fr: "forêt", it: "foresta", pt: "floresta", ru: "лес", uk: "ліс", cs: "les", sk: "les" },
  { pl: "kolor", en: "color; colour", de: "Farbe", es: "color", fr: "couleur", it: "colore", pt: "cor", ru: "цвет", uk: "колір", cs: "barva", sk: "farba" },
  { pl: "czerwony", en: "red", de: "rot", es: "rojo", fr: "rouge", it: "rosso", pt: "vermelho", ru: "красный", uk: "червоний", cs: "červený", sk: "červený" },
  { pl: "zielony", en: "green", de: "grün", es: "verde", fr: "vert", it: "verde", pt: "verde", ru: "зелёный", uk: "зелений", cs: "zelený", sk: "zelený" },
  { pl: "uczeń", en: "student; pupil", de: "Schüler", es: "alumno", fr: "élève", it: "alunno", pt: "aluno", ru: "ученик", uk: "учень", cs: "žák", sk: "žiak" },
  { pl: "nauczyciel", en: "teacher", de: "Lehrer", es: "profesor", fr: "professeur", it: "insegnante", pt: "professor", ru: "учитель", uk: "учитель", cs: "učitel", sk: "učiteľ" },
  { pl: "książka", en: "book", de: "Buch", es: "libro", fr: "livre", it: "libro", pt: "livro", ru: "книга", uk: "книга", cs: "kniha", sk: "kniha" },
  { pl: "zeszyt", en: "notebook", de: "Heft", es: "cuaderno", fr: "cahier", it: "quaderno", pt: "caderno", ru: "тетрадь", uk: "зошит", cs: "sešit", sk: "zošit" },
  { pl: "ołówek", en: "pencil", de: "Bleistift", es: "lápiz", fr: "crayon", it: "matita", pt: "lápis", ru: "карандаш", uk: "олівець", cs: "tužka", sk: "ceruzka" },
  { pl: "pytanie", en: "question", de: "Frage", es: "pregunta", fr: "question", it: "domanda", pt: "pergunta", ru: "вопрос", uk: "питання", cs: "otázka", sk: "otázka" },
  { pl: "odpowiedź", en: "answer", de: "Antwort", es: "respuesta", fr: "réponse", it: "risposta", pt: "resposta", ru: "ответ", uk: "відповідь", cs: "odpověď", sk: "odpoveď" },
  { pl: "słowo", en: "word", de: "Wort", es: "palabra", fr: "mot", it: "parola", pt: "palavra", ru: "слово", uk: "слово", cs: "slovo", sk: "slovo" },
  { pl: "zdanie", en: "sentence", de: "Satz", es: "oración", fr: "phrase", it: "frase", pt: "frase", ru: "предложение", uk: "речення", cs: "věta", sk: "veta" },
  { pl: "rzeczownik", en: "noun", de: "Nomen", es: "sustantivo", fr: "nom", it: "sostantivo", pt: "substantivo", ru: "существительное", uk: "іменник", cs: "podstatné jméno", sk: "podstatné meno" },
  { pl: "czasownik", en: "verb", de: "Verb", es: "verbo", fr: "verbe", it: "verbo", pt: "verbo", ru: "глагол", uk: "дієслово", cs: "sloveso", sk: "sloveso" },
  { pl: "przymiotnik", en: "adjective", de: "Adjektiv", es: "adjetivo", fr: "adjectif", it: "aggettivo", pt: "adjetivo", ru: "прилагательное", uk: "прикметник", cs: "přídavné jméno", sk: "prídavné meno" },
  { pl: "przysłówek", en: "adverb", de: "Adverb", es: "adverbio", fr: "adverbe", it: "avverbio", pt: "advérbio", ru: "наречие", uk: "прислівник", cs: "příslovce", sk: "príslovka" },
  { pl: "ułamek", en: "fraction", de: "Bruch", es: "fracción", fr: "fraction", it: "frazione", pt: "fração", ru: "дробь", uk: "дріб", cs: "zlomek", sk: "zlomok" },
  { pl: "licznik", en: "numerator", de: "Zähler", es: "numerador", fr: "numérateur", it: "numeratore", pt: "numerador", ru: "числитель", uk: "чисельник", cs: "čitatel", sk: "čitateľ" },
  { pl: "mianownik", en: "denominator", de: "Nenner", es: "denominador", fr: "dénominateur", it: "denominatore", pt: "denominador", ru: "знаменатель", uk: "знаменник", cs: "jmenovatel", sk: "menovateľ" },
  { pl: "dodawanie", en: "addition", de: "Addition", es: "suma", fr: "addition", it: "addizione", pt: "adição", ru: "сложение", uk: "додавання", cs: "sčítání", sk: "sčítanie" },
  { pl: "mnożenie", en: "multiplication", de: "Multiplikation", es: "multiplicación", fr: "multiplication", it: "moltiplicazione", pt: "multiplicação", ru: "умножение", uk: "множення", cs: "násobení", sk: "násobenie" },
  { pl: "dzielenie", en: "division", de: "Division", es: "división", fr: "division", it: "divisione", pt: "divisão", ru: "деление", uk: "ділення", cs: "dělení", sk: "delenie" },
  { pl: "równanie", en: "equation", de: "Gleichung", es: "ecuación", fr: "équation", it: "equazione", pt: "equação", ru: "уравнение", uk: "рівняння", cs: "rovnice", sk: "rovnica" },
  { pl: "przyroda", en: "nature", de: "Natur", es: "naturaleza", fr: "nature", it: "natura", pt: "natureza", ru: "природа", uk: "природа", cs: "příroda", sk: "príroda" },
  { pl: "roślina", en: "plant", de: "Pflanze", es: "planta", fr: "plante", it: "pianta", pt: "planta", ru: "растение", uk: "рослина", cs: "rostlina", sk: "rastlina" },
  { pl: "zwierzę", en: "animal", de: "Tier", es: "animal", fr: "animal", it: "animale", pt: "animal", ru: "животное", uk: "тварина", cs: "zvíře", sk: "zviera" },
  { pl: "komórka", en: "cell", de: "Zelle", es: "célula", fr: "cellule", it: "cellula", pt: "célula", ru: "клетка", uk: "клітина", cs: "buňka", sk: "bunka" },
  { pl: "woda", en: "water", de: "Wasser", es: "agua", fr: "eau", it: "acqua", pt: "água", ru: "вода", uk: "вода", cs: "voda", sk: "voda" },
  { pl: "powietrze", en: "air", de: "Luft", es: "aire", fr: "air", it: "aria", pt: "ar", ru: "воздух", uk: "повітря", cs: "vzduch", sk: "vzduch" },
  { pl: "energia", en: "energy", de: "Energie", es: "energía", fr: "énergie", it: "energia", pt: "energia", ru: "энергия", uk: "енергія", cs: "energie", sk: "energia" },
  { pl: "siła", en: "force", de: "Kraft", es: "fuerza", fr: "force", it: "forza", pt: "força", ru: "сила", uk: "сила", cs: "síla", sk: "sila" },
  { pl: "prędkość", en: "speed; velocity", de: "Geschwindigkeit", es: "velocidad", fr: "vitesse", it: "velocità", pt: "velocidade", ru: "скорость", uk: "швидкість", cs: "rychlost", sk: "rýchlosť" },
  { pl: "masa", en: "mass", de: "Masse", es: "masa", fr: "masse", it: "massa", pt: "massa", ru: "масса", uk: "маса", cs: "hmotnost", sk: "hmotnosť" },
  { pl: "objętość", en: "volume", de: "Volumen", es: "volumen", fr: "volume", it: "volume", pt: "volume", ru: "объём", uk: "об'єм", cs: "objem", sk: "objem" },
  { pl: "gęstość", en: "density", de: "Dichte", es: "densidad", fr: "masse volumique", it: "densità", pt: "densidade", ru: "плотность", uk: "густина", cs: "hustota", sk: "hustota" },
  { pl: "Ziemia", en: "Earth", de: "Erde", es: "Tierra", fr: "Terre", it: "Terra", pt: "Terra", ru: "Земля", uk: "Земля", cs: "Země", sk: "Zem" },
  { pl: "rzeka", en: "river", de: "Fluss", es: "río", fr: "rivière", it: "fiume", pt: "rio", ru: "река", uk: "річка", cs: "řeka", sk: "rieka" },
  { pl: "góra", en: "mountain", de: "Berg", es: "montaña", fr: "montagne", it: "montagna", pt: "montanha", ru: "гора", uk: "гора", cs: "hora", sk: "hora" },
  { pl: "historia", en: "history", de: "Geschichte", es: "historia", fr: "histoire", it: "storia", pt: "história", ru: "история", uk: "історія", cs: "dějiny", sk: "dejiny" },
  { pl: "nauka", en: "science", de: "Wissenschaft", es: "ciencia", fr: "science", it: "scienza", pt: "ciência", ru: "наука", uk: "наука", cs: "věda", sk: "veda" },
  { pl: "gramatyka", en: "grammar", de: "Grammatik", es: "gramática", fr: "grammaire", it: "grammatica", pt: "gramática", ru: "грамматика", uk: "граматика", cs: "gramatika", sk: "gramatika" },
  { pl: "słońce", en: "Sun", de: "Sonne", es: "Sol", fr: "Soleil", it: "Sole", pt: "Sol", ru: "Солнце", uk: "Сонце", cs: "Slunce", sk: "Slnko" },
  { pl: "księżyc", en: "Moon", de: "Mond", es: "Luna", fr: "Lune", it: "Luna", pt: "Lua", ru: "Луна", uk: "Місяць", cs: "Měsíc", sk: "Mesiac" },
  { pl: "przyjaciel", en: "friend", de: "Freund", es: "amigo", fr: "ami", it: "amico", pt: "amigo", ru: "друг", uk: "друг", cs: "přítel", sk: "priateľ" },
  { pl: "środowisko", en: "environment", de: "Umwelt", es: "medio ambiente", fr: "environnement", it: "ambiente", pt: "ambiente", ru: "окружающая среда", uk: "довкілля", cs: "životní prostředí", sk: "životné prostredie" },
  { pl: "bezpieczeństwo", en: "safety; security", de: "Sicherheit", es: "seguridad", fr: "sécurité", it: "sicurezza", pt: "segurança", ru: "безопасность", uk: "безпека", cs: "bezpečnost", sk: "bezpečnosť" },
  { pl: "komputer", en: "computer", de: "Computer", es: "ordenador; computadora", fr: "ordinateur", it: "computer", pt: "computador", ru: "компьютер", uk: "комп'ютер", cs: "počítač", sk: "počítač" }
];

const SPELLING_FIXES = {
pl: new Map(Object.entries({
  "napewno": "na pewno", "na prawdę": "naprawdę", "narazie": "na razie",
  "wogóle": "w ogóle", "wogule": "w ogóle", "wogole": "w ogóle",
  "napewno że": "na pewno że", "conajmniej": "co najmniej", "po za tym": "poza tym", "na przeciwko": "naprzeciwko",
  "z przed": "sprzed", "wziąść": "wziąć", "włanczać": "włączać",
  "włanczam": "włączam", "włancza": "włącza", "poszłem": "poszedłem", "przyszłem": "przyszedłem",
  "ktury": "który", "ktura": "która", "kture": "które", "żecz": "rzecz",
  "rzycie": "życie", "rzaden": "żaden", "chistorja": "historia", "chistoria": "historia",
  "jusz": "już", "muj": "mój", "mojom": "moją", "lubie": "lubię",
  "wziąść udział": "wziąć udział", "z kąd": "skąd", "spowrotem": "z powrotem",
  "odrazu": "od razu", "niewiem": "nie wiem", "naprawde": "naprawdę",
  "zpod": "spod", "zpośród": "spośród", "z poza": "spoza", "w tedy": "wtedy",
  "napewno nie": "na pewno nie", "wogóle nie": "w ogóle nie"
})),
en: new Map(Object.entries({
  "definately": "definitely", "recieve": "receive", "seperate": "separate", "becouse": "because",
  "wich": "which", "freind": "friend", "thier": "their", "alot": "a lot", "enviroment": "environment",
  "adress": "address", "tommorow": "tomorrow", "begining": "beginning", "untill": "until"
})),
es: new Map(Object.entries({
  "arbol": "árbol", "facil": "fácil", "rapido": "rápido", "tambien": "también", "ingles": "inglés",
  "matematicas": "matemáticas", "educacion": "educación", "cancion": "canción", "corazon": "corazón",
  "lapiz": "lápiz", "dia": "día", "pais": "país"
})),
fr: new Map(Object.entries({ "ecole": "école", "eleve": "élève", "francais": "français", "francaise": "française", "garcon": "garçon" })),
it: new Map(Object.entries({ "perche": "perché", "citta": "città", "cosi": "così", "piu": "più" })),
pt: new Map(Object.entries({ "voce": "você", "nao": "não", "agua": "água", "lingua": "língua", "portugues": "português" })),
cs: new Map(Object.entries({ "skola": "škola" })),
sk: new Map(Object.entries({ "skola": "škola" }))
};

const POLISH_WORDS = {
  "ładny": { synonyms: ["piękny", "urodziwy", "estetyczny"], antonyms: ["brzydki", "nieestetyczny"] },
  "piękny": { synonyms: ["ładny", "uroczy", "zachwycający"], antonyms: ["brzydki", "odrażający"] },
  "dobry": { synonyms: ["właściwy", "udany", "życzliwy"], antonyms: ["zły", "niewłaściwy"] },
  "zły": { synonyms: ["niedobry", "niekorzystny", "gniewny"], antonyms: ["dobry", "właściwy"] },
  "szybki": { synonyms: ["prędki", "żwawy", "błyskawiczny"], antonyms: ["wolny", "powolny"] },
  "wolny": { synonyms: ["powolny", "niespieszny"], antonyms: ["szybki", "prędki"] },
  "duży": { synonyms: ["wielki", "ogromny", "rozległy"], antonyms: ["mały", "niewielki"] },
  "mały": { synonyms: ["niewielki", "drobny", "malutki"], antonyms: ["duży", "ogromny"] },
  "mądry": { synonyms: ["rozsądny", "inteligentny", "roztropny"], antonyms: ["nierozsądny", "niemądry"] },
  "odważny": { synonyms: ["dzielny", "śmiały", "mężny"], antonyms: ["tchórzliwy", "bojaźliwy"] },
  "szczęśliwy": { synonyms: ["radosny", "uradowany", "zadowolony"], antonyms: ["smutny", "nieszczęśliwy"] },
  "smutny": { synonyms: ["przygnębiony", "zasmucony", "zmartwiony"], antonyms: ["radosny", "wesoły"] },
  "mówić": { synonyms: ["rozmawiać", "opowiadać", "wypowiadać się"], antonyms: ["milczeć"] },
  "ważny": { synonyms: ["istotny", "znaczący", "kluczowy"], antonyms: ["błahy", "nieistotny"] },
  "ciekawe": { synonyms: ["interesujące", "zajmujące", "intrygujące"], antonyms: ["nudne", "nieciekawe"] }
};

const ENGLISH_WORDS = {
  fast: { synonyms: ["quick", "rapid", "swift"], antonyms: ["slow", "sluggish"] },
  big: { synonyms: ["large", "huge", "enormous"], antonyms: ["small", "tiny"] },
  small: { synonyms: ["little", "tiny", "minor"], antonyms: ["big", "large"] },
  happy: { synonyms: ["glad", "joyful", "cheerful"], antonyms: ["sad", "unhappy"] },
  sad: { synonyms: ["unhappy", "gloomy", "downcast"], antonyms: ["happy", "cheerful"] },
  good: { synonyms: ["great", "excellent", "fine"], antonyms: ["bad", "poor"] },
  beautiful: { synonyms: ["pretty", "lovely", "attractive"], antonyms: ["ugly", "unattractive"] },
  begin: { synonyms: ["start", "commence"], antonyms: ["finish", "end"] }
};

const SPANISH_WORDS = {
  "rápido": { synonyms: ["veloz", "ligero"], antonyms: ["lento", "despacio"] },
  "grande": { synonyms: ["enorme", "amplio"], antonyms: ["pequeño", "reducido"] },
  "pequeño": { synonyms: ["diminuto", "chico"], antonyms: ["grande", "enorme"] },
  "feliz": { synonyms: ["contento", "alegre"], antonyms: ["triste", "infeliz"] },
  "bueno": { synonyms: ["excelente", "positivo"], antonyms: ["malo", "negativo"] },
  "bonito": { synonyms: ["lindo", "hermoso"], antonyms: ["feo"] }
};

const GERMAN_WORDS = {
  schnell: { synonyms: ["rasch", "flink"], antonyms: ["langsam"] },
  groß: { synonyms: ["riesig", "gewaltig"], antonyms: ["klein"] },
  klein: { synonyms: ["winzig", "niedrig"], antonyms: ["groß"] },
  glücklich: { synonyms: ["froh", "zufrieden"], antonyms: ["traurig"] },
  gut: { synonyms: ["prima", "ausgezeichnet"], antonyms: ["schlecht"] }
};

const SYNONYM_DICTIONARIES = { pl: POLISH_WORDS, en: ENGLISH_WORDS, es: SPANISH_WORDS, de: GERMAN_WORDS };

const DEFINITIONS = {
  "rzeczownik": "Nazywa osoby, zwierzęta, rzeczy, miejsca, zjawiska i pojęcia. Odpowiada na pytania kto? co?",
  "czasownik": "Nazywa czynność lub stan. W formie osobowej odpowiada między innymi na pytania co robi? co się z nim dzieje?",
  "przymiotnik": "Opisuje cechy osób, rzeczy i zjawisk; odpowiada na pytania jaki? jaka? jakie?",
  "przysłówek": "Najczęściej określa czasownik i odpowiada na pytania jak? gdzie? kiedy?",
  "synonim": "Wyraz bliski znaczeniowo innemu wyrazowi. Synonimy nie zawsze dają się zamieniać w każdym kontekście.",
  "antonim": "Wyraz o znaczeniu przeciwstawnym do innego wyrazu.",
  "metafora": "Przenośne połączenie wyrazów, którego znaczenia nie odczytujemy dosłownie.",
  "porównanie": "Zestawienie dwóch zjawisk ze względu na podobną cechę, często z użyciem słów jak, niby lub niczym.",
  "noun": "A noun names a person, place, thing, or idea. In Polish grammar it is called rzeczownik.",
  "verb": "A verb expresses an action or a state. In Polish grammar it is called czasownik.",
  "adjective": "An adjective describes a noun. In Polish grammar it is called przymiotnik.",
  "fraction": "A fraction represents part of a whole. The numerator is above the line and the denominator is below it."
};

const GRAMMAR_NOTES = {
  "present simple": "Present Simple opisuje zwyczaje, rutyny i fakty. W 3. osobie liczby pojedynczej zwykle dodajemy do czasownika -s lub -es.",
  "present continuous": "Present Continuous opisuje czynność trwającą teraz lub sytuację tymczasową. Budowa: am/is/are + czasownik z końcówką -ing.",
  "past simple": "Past Simple opisuje zakończone wydarzenia z przeszłości. W pytaniach często używamy did + podstawowa forma czasownika.",
  "future simple": "Future Simple z will służy między innymi do przewidywań, obietnic i spontanicznych decyzji. Po will używamy podstawowej formy czasownika.",
  "a an the": "A/an wprowadzają często pojedynczy, policzalny rzeczownik, a the wskazuje rzecz znaną lub konkretną. Wybór a/an zależy od dźwięku rozpoczynającego następne słowo.",
  "nie z czasownikami": "Nie z czasownikami w języku polskim zwykle zapisujemy osobno, np. nie czytam, nie zrobił. Są szczególne konstrukcje, więc w razie wątpliwości sprawdź konkretny przykład.",
  "nie z przymiotnikami": "Nie z przymiotnikami w stopniu równym zwykle piszemy łącznie, np. nieduży. Przy przeciwstawieniu lub stopniowaniu mogą obowiązywać inne zasady.",
  "przecinek przed ale": "Przed spójnikiem ale zwykle stawiamy przecinek, gdy łączy przeciwstawione części zdania: Chciałem wyjść, ale padało.",
  "przecinek przed że": "Zdanie podrzędne wprowadzone przez że oddzielamy przecinkiem: Wiem, że masz rację.",
  "hiszpańskie ser i estar": "Ser opisuje między innymi tożsamość i cechy, a estar często stan lub położenie. Dobór zależy od znaczenia i całego zdania; reguła nie sprowadza się do prostego „stałe kontra chwilowe”."
};

export function requestedTarget(text) {
  const folded = fold(text);
  const suffix = folded.match(/\b(?:na|po|into|to|in|en)\s+(.+)$/);
  const searchTarget = suffix?.[1] || folded;
  for (const [code, aliases] of Object.entries(LANGUAGE_ALIASES)) {
    if (aliases.split("|").some(alias => searchTarget.includes(fold(alias)))) return code;
  }
  for (const [code, label] of Object.entries(LANGUAGE_PROFILE_NAMES)) {
    if (searchTarget.includes(fold(label))) return code;
  }
  return null;
}

export function getDictionarySearchTerm(question) {
  let term = String(question || "").trim()
    .replace(/^.*?\b(?:jak(?:\s+po\s+[\p{L}]+)?\s+jest|jak jest|jak powiedziec|how do you say|what is|translate|przet[lł]umacz\w*|tlumacz\w*|co znaczy|what does|como se dice|meaning of)\s+/iu, "")
    .replace(/\b(?:mean|meaning|significa|znaczy)\b.*$/iu, "")
    .replace(/\s+(?:po|na|in|into|to|en)\s+[\p{L}\p{M}-]+\s*$/iu, "")
    .replace(/^(?:sema|please|prosz[eę]|powiedz mi|tell me|can you|could you)\s+/iu, "")
    .replace(/["'“”„?]+/gu, "")
    .trim();
  return term;
}

export function isDictionaryQuestion(question) {
  const text = fold(question);
  return /\b(przetlumacz\w*|tlumacz\w*|tlumaczenie\w*|translate\w*|traduc\w*|traduire|ubersetz\w*|traduci|traduz\w*|переведи|переклади|preloz\w*|jak jest .* po|jak po .* jest|jak powiedziec|how do you say|what is .* in|como se dice|en ingles|in english|co znaczy|co to znaczy|que significa|que veut dire|was bedeutet|what does .* mean|meaning of|synonim\w*|sinonim\w*|synonym\w*|antonim\w*|antonym\w*|jak sie pisze|jak zapisac|pisownia|ortografia|spell check|check spelling|how do you spell|rechtschreibung|orthographe|como se escribe|wie schreibt man)\b/.test(text);
}

function findWord(question) {
  const folded = fold(question);
  return WORDS
    .map(entry => ({ entry, terms: Object.values(entry).flatMap(value => value.split(";").map(fold)).filter(Boolean) }))
    .sort((a, b) => Math.max(...b.terms.map(term => term.length)) - Math.max(...a.terms.map(term => term.length)))
    .find(({ terms }) => terms.some(term => (` ${folded} `).includes(` ${term} `)))?.entry || null;
}

function findSpellingFixes(text, language = "pl") {
  let corrected = text;
  const found = [];
  const fixes = [...(SPELLING_FIXES[language] || SPELLING_FIXES.pl).entries()].sort((a, b) => b[0].length - a[0].length);
  for (const [wrong, right] of fixes) {
    const spellingPattern = wrong.replace(/\s+/g, "\\s+");
    const pattern = new RegExp(`(^|[^\\p{L}])(${spellingPattern})(?=$|[^\\p{L}])`, "giu");
    if (pattern.test(corrected)) {
      pattern.lastIndex = 0;
      corrected = corrected.replace(pattern, `$1${right}`);
      found.push({ wrong, right });
    }
  }
  return { corrected, found };
}

function answerSpelling(question) {
  const candidate = question
    .replace(/^(?:jak\s+si[eę]\s+pisze|jak\s+zapisać|sprawdź\s+(?:pisownię|ortografię)|sprawd[zź]\s+(?:pisowni[eę]|ortografi[eę])|popraw\s+zapis|czy\s+poprawnie\s+(?:napisałem|napisałam|napisano)|how\s+do\s+you\s+spell|check\s+spelling(?:\s+of)?|spell\s+check|como\s+se\s+escribe|comment\s+[eé]crire|come\s+si\s+scrive|como\s+se\s+escreve|wie\s+schreibt\s+man)\s*[:,]?\s*/i, "")
    .replace(/[?]+$/g, "")
    .trim();
  const language = requestedTarget(question) || detectQuestionLanguage(question);
  const { corrected, found } = findSpellingFixes(candidate || question, language);
  if (found.length) {
    const changes = [...new Map(found.map(item => [`${item.wrong}:${item.right}`, item])).values()];
    return `## 📖 Słownik ortograficzny\n\nPoprawny zapis: **${corrected.trim()}**\n\n${changes.map(item => `• „${item.wrong}” → „${item.right}”`).join("\n")}\n\nTo lokalny zestaw częstych pomyłek; przy rzadszym wyrazie mogę nie znać poprawnej formy.`;
  }
  return null;
}

export function answerDictionaryQuestion(question) {
  const raw = String(question || "").trim();
  const text = fold(raw);
  const asksSpelling = /\b(jak sie pisze|jak zapisac|pisownia|ortografia|sprawdz pisownie|sprawdz ortografie|czy poprawnie napis|popraw zapis|spell check|check spelling|how do you spell|rechtschreibung|orthographe|como se escribe|comment ecrire|come si scrive|como se escreve|wie schreibt man|jak se pise)\b/.test(text);
  const asksTranslation = /\b(przetlumacz\w*|tlumacz\w*|tlumaczenie\w*|translate\w*|traduc\w*|traduire|ubersetz\w*|traduci|traduz\w*|переведи|переклади|preloz\w*|jak jest .* po|jak po .* jest|jak powiedziec|how do you say|what is .* in|como se dice|en ingles|en frances|en aleman|in english|in german|in french|in spanish|po angielsk\w*|po niemieck\w*|po hiszpansk\w*|po francusk\w*|po wlosk\w*|po portugalsk\w*|po rosyjsk\w*|po ukrainsk\w*|po czesk\w*|po slowack\w*|na angiels\w*|na niemieck\w*|na hiszpansk\w*|na francusk\w*|na wlosk\w*|na portugalsk\w*|na rosyjsk\w*|na ukrainsk\w*|na czesk\w*|na slowack\w*)\b/.test(text);
  const asksSynonym = /\b(synonim\w*|sinonim\w*|synonym\w*|wyraz bliskoznawczy|bliskoznaczne)\b/.test(text);
  const asksAntonym = /\b(antonim\w*|antonym\w*|wyraz przeciwstawny|przeciwienstwo slowa)\b/.test(text);
  const asksMeaning = /\b(co znaczy|co to znaczy|que significa|que veut dire|was bedeutet|znaczenie slowa|definicja slowa|co oznacza slowo|what does .* mean|meaning of)\b/.test(text);
  const asksGrammar = /\b(regula gramatyczna|gramatyka|czas present simple|present continuous|past simple|future simple|a an the|ser i estar|nie z czasownikami|nie z przymiotnikami|przecinek przed ale|przecinek przed ze)\b/.test(text);
  const asksDictionaryList = /\b(jakie slowniki|jakie slowniki masz|rodzaje slownikow|slowniki koali|slownik ortograficzny)\b/.test(text);

  if (asksDictionaryList) {
    return "## 📚 Słowniki Koali\n\nKoala ma lokalny zestaw częstych tłumaczeń, poprawek pisowni, synonimów, antonimów i krótkich definicji. Gdy brakuje hasła, automatycznie szuka go w publicznych Wikisłownikach dla obsługiwanych języków i streszcza znaleziony wpis. Nie korzysta przy tym z zewnętrznego modelu AI.\n\nZapytaj np. „jak się pisze napewno?”, „synonim słowa szybki?”, „co znaczy noun?” albo „jak jest cześć po hiszpańsku?”";
  }

  if (asksSpelling) {
    const language = requestedTarget(raw) || detectQuestionLanguage(raw);
    return SPELLING_FIXES[language] ? answerSpelling(raw) : null;
  }

  if (asksTranslation) {
    const word = findWord(raw);
    if (!word) return null;
    const target = requestedTarget(raw) || "en";
    const value = word[target];
    if (!value) return null;
    return `## 📖 Słownik ${displayLanguageName(target)}\n\n**${word.pl}** → **${value}**${value.includes(";") ? " (zależnie od kontekstu)" : ""}\n\nTo krótkie hasło słownikowe. Jeśli podasz całe zdanie, pomogę dobrać tłumaczenie do kontekstu.`;
  }

  if (asksSynonym || asksAntonym) {
    const language = detectQuestionLanguage(raw);
    const dictionary = SYNONYM_DICTIONARIES[language] || POLISH_WORDS;
    const word = Object.keys(dictionary).sort((a, b) => b.length - a.length).find(key => text.includes(fold(key)));
    if (!word) return null;
    const values = dictionary[word][asksSynonym ? "synonyms" : "antonyms"];
    return `## 📖 Słownik ${asksSynonym ? "synonimów" : "antonimów"}\n\n**${word}**: ${values.join(", ")}.\n\nDobór zależy od zdania — nie każdy wyraz z listy pasuje w każdym kontekście.`;
  }

  if (asksMeaning) {
    const term = Object.keys(DEFINITIONS).sort((a, b) => b.length - a.length).find(key => text.includes(fold(key)));
    if (term) return `## 📖 Znaczenie słowa „${term}”\n\n${DEFINITIONS[term]}`;
    const word = findWord(raw);
    if (word) return `## 📖 Słownik\n\n**${word.pl}** — ${word.en}; ${word.de}; ${word.es}.`;
    return null;
  }

  if (asksGrammar) {
    const term = Object.keys(GRAMMAR_NOTES).sort((a, b) => b.length - a.length).find(key => text.includes(fold(key)));
    if (term) return `## 📖 Mini słownik gramatyczny\n\n**${term}** — ${GRAMMAR_NOTES[term]}`;
  }

  return null;
}

export const DICTIONARY_LANGUAGES = Object.freeze({ ...LANGUAGE_NAMES });
