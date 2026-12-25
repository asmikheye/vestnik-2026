const ICONS = {
  "gift": "<path d=\"M12 7v14\"/><path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\"/><rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\"/>",
  "headset": "<path d=\"M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z\"/><path d=\"M21 16v2a4 4 0 0 1-4 4h-5\"/>",
  "heart": "<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>",
  "sparkles": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>",
  "calendar-days": "<path d=\"M8 2v3\"/><path d=\"M16 2v3\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M8 13h.01\"/><path d=\"M12 13h.01\"/><path d=\"M16 13h.01\"/><path d=\"M8 17h.01\"/><path d=\"M12 17h.01\"/><path d=\"M16 17h.01\"/>",
  "phone-call": "<path d=\"M13 2a9 9 0 0 1 9 9\"/><path d=\"M13 6a5 5 0 0 1 5 5\"/><path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>",
  "search": "<path d=\"m21 21-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/>",
  "coffee": "<path d=\"M10 2v2\"/><path d=\"M14 2v2\"/><path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/><path d=\"M6 2v2\"/>",
  "trophy": "<path d=\"M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2\"/><path d=\"M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2\"/><path d=\"M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3\"/><path d=\"M4 22h16\"/><path d=\"M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z\"/><path d=\"M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3\"/>",
  "glasses": "<circle cx=\"6\" cy=\"15\" r=\"4\"/><circle cx=\"18\" cy=\"15\" r=\"4\"/><path d=\"M14 15a2 2 0 0 0-2-2 2 2 0 0 0-2 2\"/><path d=\"M2.5 13 5 7c.7-1.3 1.4-2 3-2\"/><path d=\"M21.5 13 19 7c-.7-1.3-1.5-2-3-2\"/>",
  "microscope": "<path d=\"M6 18h8\"/><path d=\"M3 22h18\"/><path d=\"M14 22a7 7 0 1 0 0-14h-1\"/><path d=\"M9 14h2\"/><path d=\"M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z\"/><path d=\"M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3\"/>",
  "lightbulb": "<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>",
  "cooking-pot": "<path d=\"M2 12h20\"/><path d=\"M20 12v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/><path d=\"m4 8 16-4\"/><path d=\"m8.86 6.78-.45-1.81a2 2 0 0 1 1.45-2.43l1.94-.48a2 2 0 0 1 2.43 1.46l.45 1.8\"/>",
  "tree-palm": "<path d=\"M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4\"/><path d=\"M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3\"/><path d=\"M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35\"/><path d=\"M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14\"/>",
  "mic-vocal": "<path d=\"m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12\"/><path d=\"M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2s-2.775-3.369-1.5-4.5\"/><circle cx=\"16\" cy=\"7\" r=\"5\"/>",
  "bike": "<path d=\"M12 17.5v-2.672a2 2 0 0 0-.586-1.414l-2.006-2.006a.5.5 0 0 1 .053-.754l3.116-2.337a.5.5 0 0 1 .716.123l1.113 1.67a2 2 0 0 0 1.664.89H17\"/><circle cx=\"16\" cy=\"5\" r=\"1\" fill=\"currentColor\"/><circle cx=\"18.5\" cy=\"17.5\" r=\"3.5\"/><circle cx=\"5.5\" cy=\"17.5\" r=\"3.5\"/>",
  "pin": "<path d=\"M12 17v5\"/><path d=\"M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z\"/>",
  "cat": "<path d=\"M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5\"/><path d=\"M8 14v.5\"/><path d=\"M16 14v.5\"/><path d=\"M11.25 16.25h1.5L12 17z\"/>",
  "sprout": "<path d=\"M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3\"/><path d=\"M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4\"/><path d=\"M5 21h14\"/>",
  "newspaper": "<path d=\"M15 18h-5\"/><path d=\"M18 14h-8\"/><path d=\"M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2\"/><rect width=\"8\" height=\"4\" x=\"10\" y=\"6\" rx=\"1\"/>",
  "gamepad-2": "<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/><line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/><line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/><line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/><path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\"/>"
};

const PHOTOS = ["assets/newspaper/a46bc10081168f2a.webp", "assets/newspaper/4cdfc5c3f72c8249.webp", "assets/newspaper/23649217eaf8ba67.webp", "assets/newspaper/00fb98fd69d5769f.webp", "assets/newspaper/9dcaf00591400b95.webp", "assets/newspaper/829018cf34ab6aa7.webp", "assets/newspaper/d3abe752f847e9db.webp", "assets/newspaper/d0d31de32d22de84.webp", "assets/newspaper/561af3ceb4c2b8bb.webp", "assets/newspaper/6e9aa2efdb1d28e3.webp"];
const AUDIO_PATHS = {
  music: "assets/newspaper/c0e0eed91b1ad852.mp3",
  effects: [
    "assets/newspaper/3eb7b6876ea43298.mp3",
    "assets/newspaper/7eee0ead20525425.mp3",
    "assets/newspaper/e25c5be18b59de1f.mp3",
    "assets/newspaper/8034e82fc50cdb32.mp3"
  ],
  bell: "assets/newspaper/cb320a772f7d999c.mp3"
};

const WISH_LABELS = [
  "КУКРОП", "Курсы", "Сто звонков", "Курьеры", "Благодарности",
  "Полминуты", "Любимый продукт", "Норма", "Горячий чай", "Обед",
  "Оценки", "Конец смены", "Отпуск", "Очередь", "Перезвон",
  "Премия", "График", "Тип внесения", "Номер карты", "Бонусы",
  "Связь", "Короткий вопрос", "Выходной", "Программа"
];

const WISHES = [
  "Тебе придёт КУКРОП на 100%.",
  "Тебя отпустят на курсы и проставят звонки за весь день.",
  "Тебе начислят 100 звонков за один день.",
  "Курьеры перестанут опаздывать.",
  "Весь день будут звонить только с благодарностями.",
  "Все твои звонки будут по 30 секунд.",
  "Покупатели будут звонить только для смены любимого продукта.",
  "Норму звонков ты выполнишь ещё до обеда.",
  "Ты наконец выпьешь чай горячим.",
  "Твой обед никто не прервёт.",
  "Все покупатели будут ставить десятки.",
  "Последний звонок закончится за пять минут до конца смены.",
  "Тебе согласуют отпуск с первого раза.",
  "Тебя ждёт смена без очереди.",
  "Ни одной заявки на перезвон за всю смену.",
  "Тебе начислят неожиданную премию.",
  "Твой график совпадёт со всеми праздниками.",
  "Все обращения будут с привычным типом внесения.",
  "Покупатели будут помнить номер карты.",
  "Все покупатели будут сразу соглашаться на бонусы.",
  "Все курьеры будут брать трубку с первого раза.",
  "Фраза «У меня короткий вопрос» окажется правдой.",
  "Тебе согласуют обмен сменами с первого раза.",
  "1С ни разу не зависнет за смену."
];

const TEAM_NAMES=["Дарья", "Катерина", "Арина", "Женя", "Татьяна", "Екатерина", "Алина", "Николай", "Екатерина", "Екатерина", "Андрей", "Иван", "Иван", "Ксения", "Руслан", "Екатерина", "Кирилл", "Мария", "Софья", "Семён", "Мария", "Саша", "Мария", "Сергей", "Екатерина", "Дмитрий", "Карина", "Антон", "Аделина", "Айтач", "Александра", "Татьяна", "Виктория", "Юля", "Анастасия", "Ангелина", "Олег", "Екатерина", "Денис", "Мария", "Татьяна", "Оксана", "Наталья", "Александр", "Дарья", "Никита", "Екатерина", "Юлия", "Евгений", "Анастасия", "Людмила", "Ева", "Татьяна", "Анита", "Даша", "Анна", "София", "Мария", "Анна", "Анна", "Алена", "Виолетта", "Кристина", "Евдокия", "Артур", "Алёна", "Елена", "Ольга", "Полина", "Владислав", "Александра", "Настя", "Алена", "Инга", "Ксения", "Надежда", "Виолетта", "Анжелика", "Юлия", "Элина", "Катерина", "Оля", "Михаил", "Ромазан", "Рамазан", "Екатерина", "Надежда", "Илья", "Александра", "Лена", "Анастасия", "Анна", "Яна", "Влад", "Кирилл", "Анастасия", "Олеся", "Григорий", "Алёна", "Эвелина", "Катенька", "Никита", "Марина", "Мария", "Элина", "Оксана", "Вероника", "Анна", "Наташа", "Андрей", "Даша", "Елизавета", "Татьяна", "Ирина", "Влад", "Татьяна", "Алина", "Эвелина", "Александра", "Данил", "Анастасия", "Анастасия", "Алина", "Екатерина", "Татьяна", "Алексей", "Александра", "Гиля", "Екатерина", "Анна", "Оксана", "Анастасия", "Алена", "Даша", "Кристина", "Анастасия", "Юлия", "Ксения", "Юлия", "София", "Кристина", "Альбина", "Кристина", "Юлия", "Екатерина", "Карина", "Сабина", "Эрик", "Татьяна", "Михаил", "Алина", "Тимур", "Алина", "Ульяна", "Татьяна", "Анастасия", "Ксения", "Артём", "Лаура", "Александра", "Анастасия", "Анна", "Олег", "Ольга", "Анна", "Наталья", "Павел", "Анастасия", "Катюша", "Анастасия", "Георгий", "Татьяна", "Анастасия", "Семён", "Артём", "Дарья", "Аделя", "Дарья", "Аполлинария", "Алина", "Ареват", "Алина", "Маргарита"];
const PERMANENT_LEADERS = ["Дарья", "Екатерина", "Ксения", "Мария"];

const TEMP_LEADERS = [
  { name: "Дарья", color: "#d64186" },
  { name: "Екатерина", color: "#4e56d6" },
  { name: "Александра", color: "#2d8a7e" },
  { name: "Алина", color: "#9c4bc7" },
  { name: "Георгий", color: "#2b6eb8" },
  { name: "Дарья", color: "#c45b38" },
  { name: "Анастасия", color: "#3d7a5a" },
  { name: "Кирилл", color: "#5848b8" },
  { name: "Тимур", color: "#b84567" },
  { name: "Татьяна", color: "#267c9c" },
  { name: "Екатерина", color: "#7350ba" },
  { name: "Ксения", color: "#2c8266" }
];

const THANKS_QUOTES = [
  "Поставьте себе пятёрку — я знаю, что когда вы звоните, я не могу оценить звонок.",
  "Ставлю две пятёрки. Осталась очень довольна приятным общением и решением моего вопроса. Вопрос был решён на отлично. Я довольна!",
  "Вопрос решился по телефону. Спасибо неспящей и надёжной поддержке ВкусВилла! Вы — оплот стабильности в этом мире.",
  "Спасибо, что перезвонили, что беспокоитесь. Составьте на себя благодарность. Спасибо вам. Всего доброго.",
  "Спасибо большое Елене за помощь! Оставляю благодарность, может быть руководство выпишет премию.",
  "Спасибо большое, что можете выслушать, за понимание, за поддержку, за вашу работу. Очень благодарна вам!",
  "Хочу оставить благодарность Ромазану за доверие, уважение к возрасту, за помощь и высокие профессиональные качества.",
  "ВЫРАЖАЮ ОГРОМНУЮ БЛАГОДАРНОСТЬ ОПЕРАТОРУ ЭЛИНЕ ЗА ВЫСОКИЙ ПРОФЕССИОНАЛИЗМ, ДОБРОЖЕЛАТЕЛЬНОСТЬ И КОМПЕТЕНТНОСТЬ!",
  "Спасибо оператору Сергею. Не успела поставить 10!! Молодец!",
  "Благодарность всем вам, что вы есть! Обнимаю! (звонок всей команде)"
];

const SCENE_META = [
  { act: "Акт I · Наш год", theme: "caff67 6134df 263f99" },
  { act: "Акт I · Наш год", theme: "d9fc72 2a2460 153459" },
  { act: "Акт I · Наш год", theme: "caff67 3c3196 194578" },
  { act: "Акт I · Наш год", theme: "ffde98 73342c 352157" },
  { act: "Акт II · Легенды и приключения", theme: "ffbe8e 712938 301527" },
  { act: "Акт II · Легенды и приключения", theme: "ffe0a6 5c3322 281d38" },
  { act: "Акт II · Легенды и приключения", theme: "caff67 273b8f 161a4a" },
  { act: "Акт II · Легенды и приключения", theme: "ffe885 3f3078 162d54" },
  { act: "Акт II · Легенды и приключения", theme: "6effdf 00645b 173f8e" },
  { act: "Акт III · Люди нашего городка", theme: "ffe1a3 c04923 007895" },
  { act: "Акт III · Люди нашего городка", theme: "ffce9d 944145 683474" },
  { act: "Акт III · Люди нашего городка", theme: "ffc4e3 a9436e 393e89" },
  { act: "Акт III · Люди нашего городка", theme: "ffd98e 6c2c7a 282b6e" },
  { act: "Акт IV · Наша история и финал", theme: "caff67 44368a 193b6b" },
  { act: "Акт IV · Игра", theme: "082b40 082b40 082b40" },
  { act: "Акт IV · Наша история и финал", theme: "b5e8b8 1c5395 352889" },
  { act: "Акт IV · Наша история и финал", theme: "9bffde 006650 183e63" }
];

function ico(name) {
  return `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
}

function townCartoonSvg() {
  return `<svg viewBox="0 0 540 390" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Мультяшный городок горячей линии">
    <defs>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#1d2b64"/>
        <stop offset="100%" stop-color="#101536"/>
      </linearGradient>
    </defs>
    <rect x="8" y="8" width="524" height="374" rx="22" fill="url(#skyGrad)" stroke="#caff66" stroke-width="3"/>
    <!-- Луна и облачко -->
    <circle cx="456" cy="68" r="28" fill="#ffe694"/>
    <circle cx="468" cy="62" r="24" fill="#1b275a"/>
    <g opacity=".85">
      <ellipse cx="110" cy="70" rx="42" ry="16" fill="#3a4c8c"/>
      <ellipse cx="132" cy="62" rx="26" ry="16" fill="#465ca6"/>
    </g>
    <!-- Вышка горячей линии с радиоволнами -->
    <path d="M262 175 L278 72 L294 175" stroke="#caff66" stroke-width="4" stroke-linejoin="round"/>
    <line x1="268" y1="138" x2="288" y2="138" stroke="#caff66" stroke-width="3"/>
    <line x1="272" y1="108" x2="284" y2="108" stroke="#caff66" stroke-width="3"/>
    <circle cx="278" cy="66" r="8" fill="#ff7fb8"/>
    <circle class="town-wave" cx="278" cy="66" r="24" stroke="#caff66" stroke-width="2.5"/>
    <circle class="town-wave" cx="278" cy="66" r="40" stroke="#70f5d8" stroke-width="2" style="animation-delay:.8s"/>
    <!-- Дом Редакции (слева) -->
    <rect x="34" y="164" width="136" height="168" rx="10" fill="#ff9e6d" stroke="#161428" stroke-width="3.5"/>
    <path d="M24 168 L102 108 L180 168 Z" fill="#e64e5b" stroke="#161428" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="56" y="188" width="32" height="34" rx="4" fill="#fff4a8" stroke="#161428" stroke-width="2.5" class="town-window"/>
    <rect x="116" y="188" width="32" height="34" rx="4" fill="#fff4a8" stroke="#161428" stroke-width="2.5" class="town-window"/>
    <rect x="56" y="242" width="32" height="34" rx="4" fill="#ffe680" stroke="#161428" stroke-width="2.5" class="town-window"/>
    <rect x="112" y="248" width="42" height="84" rx="6" fill="#5e342b" stroke="#161428" stroke-width="3"/>
    <rect x="50" y="138" width="104" height="22" rx="6" fill="#fff6e0" stroke="#161428" stroke-width="2.5"/>
    <text x="102" y="153" text-anchor="middle" fill="#161428" font-size="11" font-weight="800" font-family="sans-serif">РЕДАКЦИЯ</text>
    <!-- Центральная станция поддержки -->
    <rect x="184" y="146" width="172" height="186" rx="12" fill="#5c4ce0" stroke="#161428" stroke-width="3.5"/>
    <rect x="196" y="114" width="148" height="34" rx="8" fill="#caff66" stroke="#161428" stroke-width="3"/>
    <text x="270" y="136" text-anchor="middle" fill="#161428" font-size="14" font-weight="900" font-family="sans-serif">ГОРЯЧАЯ ЛИНИЯ</text>
    <rect x="206" y="170" width="52" height="44" rx="8" fill="#d9f9ff" stroke="#161428" stroke-width="2.5" class="town-window"/>
    <rect x="282" y="170" width="52" height="44" rx="8" fill="#d9f9ff" stroke="#161428" stroke-width="2.5" class="town-window"/>
    <rect x="206" y="232" width="128" height="42" rx="8" fill="#ffe69c" stroke="#161428" stroke-width="2.5" class="town-window"/>
    <!-- Научный купол и детективное бюро (справа) -->
    <path d="M372 220 C372 168, 496 168, 496 220 Z" fill="#6effdf" stroke="#161428" stroke-width="3.5"/>
    <rect x="372" y="220" width="124" height="112" rx="10" fill="#2e8b82" stroke="#161428" stroke-width="3.5"/>
    <circle cx="434" cy="256" r="20" fill="#fff4b8" stroke="#161428" stroke-width="2.5" class="town-window"/>
    <rect x="392" y="290" width="84" height="24" rx="6" fill="#fff4d8" stroke="#161428" stroke-width="2.5"/>
    <text x="434" y="306" text-anchor="middle" fill="#161428" font-size="10.5" font-weight="800" font-family="sans-serif">НИИ И БЮРО</text>
    <!-- Снежный сугроб и ёлочки -->
    <path d="M8 334 Q140 314 270 330 Q400 344 532 322 L532 382 L8 382 Z" fill="#eef6ff" stroke="#161428" stroke-width="3"/>
    <polygon points="178,332 192,286 206,332" fill="#218c67" stroke="#161428" stroke-width="2.5"/>
    <polygon points="350,334 366,282 382,334" fill="#218c67" stroke="#161428" stroke-width="2.5"/>
    <!-- Летающее письмо-газета -->
    <g class="town-plane">
      <polygon points="94,96 142,84 118,116 112,103" fill="#caff66" stroke="#161428" stroke-width="2.5" stroke-linejoin="round"/>
      <line x1="68" y1="106" x2="88" y2="100" stroke="#caff66" stroke-width="2.5" stroke-dasharray="4 4"/>
    </g>
  </svg>`;
}

function georgyCartoonSvg(){return `<svg viewBox="0 0 520 355" xmlns="http://www.w3.org/2000/svg" aria-label="Георгий работает на двух линиях, проверяет заметки и пьёт чай">
<defs>
<linearGradient id="nightG" x2="0" y2="1"><stop stop-color="#13193f"/><stop offset="1" stop-color="#ae5676"/></linearGradient>
<linearGradient id="jumper" x2=".8" y2="1"><stop stop-color="#9e92ff"/><stop offset="1" stop-color="#5442bc"/></linearGradient>
<linearGradient id="skinG" x2=".6" y2="1"><stop stop-color="#ffe0b1"/><stop offset="1" stop-color="#f29d78"/></linearGradient>
<pattern id="cityG" width="61" height="110" patternUnits="userSpaceOnUse"><path fill="#252249" d="M0 110V38H33V16H56V110Z"/><path stroke="#ffbf7b" stroke-width="5" d="M6 47h6m4 0h6m17-20h8m-8 16h8M6 66h7m4 10h7m17-12h7"/></pattern>
<pattern id="keysG" width="13" height="9" patternUnits="userSpaceOnUse"><rect width="11" height="7" rx="2" fill="#858bc4"/></pattern>
</defs>
<rect width="520" height="355" rx="23" fill="url(#nightG)"/>
<circle cx="417" cy="66" r="34" fill="#ffe3a0"/><circle cx="406" cy="56" r="30" fill="#382854"/>
<path fill="url(#cityG)" d="M0 110H520V220H0Z"/>
<path stroke="#191837" stroke-width="9" d="M132 0V218M388 0V218M0 215H520"/>
<path d="M0 15Q250 75 520 15" stroke="#15172c" stroke-width="3" fill="none"/>
<g class="glints" fill="#ffde94">${Array.from({length:15},(_,i)=>'<circle cx="'+(15+i*35)+'" cy="'+(21+30*Math.sin(Math.PI*i/14))+'" r="4"/>').join('')}</g>
<g stroke="#14142e" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
<rect x="183" y="104" width="154" height="203" rx="40" fill="#3c3965"/>
<g fill="none" stroke-width="24" stroke="#8270e5"><path class="gLeft" d="M211 204Q172 212 162 137"/><path class="gTea" d="M305 204Q362 227 361 163"/><path class="gKey" d="M219 240Q179 251 216 286"/><path class="gKey2" d="M301 242Q335 268 301 291"/></g>
<path d="M194 274Q187 176 233 175H288Q332 175 325 274Z" fill="url(#jumper)"/>
<path d="M236 178Q260 218 284 178" fill="#ed9267"/><path stroke="#e1dbff" stroke-width="3" d="M246 202v24m26-24v20"/>
<g class="gHead">
<rect x="205" y="75" width="109" height="108" rx="48" fill="url(#skinG)"/>
<path d="M207 117Q184 77 215 63Q219 38 252 49Q280 28 308 48L301 53Q337 67 314 117L297 84Q252 108 228 89Z" fill="#372337"/>
<path d="M195 119C185 20 333 13 324 119" fill="none" stroke-width="11"/>
<g fill="#66e1ce"><rect x="187" y="107" width="23" height="44" rx="10"/><rect x="310" y="107" width="23" height="44" rx="10"/></g>
<path d="M322 148Q319 170 286 164" fill="none"/><path stroke-width="10" d="M285 164h-5"/>
<g class="gBlink" fill="#161632"><ellipse cx="237" cy="126" rx="3" ry="6"/><ellipse cx="280" cy="126" rx="3" ry="6"/></g>
<path d="M249 151q11 10 22-2m-44-38 15-2m32 0 13 3" fill="none" stroke-width="3"/>
</g>
<path fill="#39325a" d="M0 265H520V333Q520 355 498 355H22Q0 355 0 333Z"/>
<path fill="url(#keysG)" d="M188 275H333L348 314H172Z"/>
<g fill="url(#skinG)"><path class="gKey" d="M194 289q-4-20 13-19l21 7q12 8 4 17h-28Z"/><path class="gKey2" d="M324 289q4-20-13-19l-21 7q-12 8-4 17h28Z"/>
<g class="gLeft"><rect x="149" y="117" width="26" height="35" rx="12"/><path d="M116 103l39-7 7 45-39 7Z" fill="#ffe297" stroke-width="2"/><path d="M127 118l10 8 11-19" stroke="#18705b" stroke-width="4" fill="none"/></g>
<g class="gTea"><rect x="348" y="144" width="27" height="32" rx="10"/><path d="M339 143q27 0 10 17h-9" fill="none" stroke="#fff1ce"/><path d="M308 134h35v32h-27Z" fill="#ffcd68"/><path class="vapour" d="M318 125q-7-8 0-14m11 14q-6-6 0-16" stroke="#fff5da" stroke-width="3" fill="none"/></g></g>
${[0,1].map(i=>'<g transform="translate('+(i?375:12)+' 184)"><path stroke-width="12" d="M65 70v28m-29 0h58"/><rect width="132" height="86" rx="10" fill="#171e42"/><text x="66" y="24" font-size="12" font-family="M" fill="white" text-anchor="middle" stroke="none">ЛИНИЯ 0'+(i+1)+'</text>'+Array.from({length:15},(_,k)=>'<path class="meterG" style="animation-delay:-'+((k*17+i*21)%60)/100+'s" stroke="'+(i?'#ffb378':'#75fadc')+'" d="M'+(16+k*7)+' 40v26"/>').join('')+'</g>').join('')}
</g></svg>
`}
function alexShelfSvg() {
  return `<svg class="alex-shelf-svg" viewBox="0 0 380 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Полка товаров Александра">
    <line x1="16" y1="74" x2="364" y2="74" stroke="#6b3e1b" stroke-width="3"/>
    <line x1="16" y1="150" x2="364" y2="150" stroke="#6b3e1b" stroke-width="3"/>
    <!-- Куриное бедро -->
    <g transform="translate(52,24)">
      <ellipse cx="22" cy="24" rx="22" ry="15" fill="#f7b377" stroke="#412611" stroke-width="2.5"/>
      <path d="M40 24 L56 24" stroke="#412611" stroke-width="5" stroke-linecap="round"/>
      <circle cx="58" cy="20" r="4.5" fill="#fff" stroke="#412611" stroke-width="2"/>
      <circle cx="58" cy="28" r="4.5" fill="#fff" stroke="#412611" stroke-width="2"/>
    </g>
    <!-- Морковь -->
    <g transform="translate(178,18)">
      <polygon points="10,16 32,16 21,54" fill="#ff7f2a" stroke="#412611" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M21 16 L14 4 M21 16 L21 2 M21 16 L28 4" stroke="#2d8c4e" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <!-- Мандарин с лупой -->
    <g transform="translate(284,96)">
      <circle cx="24" cy="26" r="21" fill="#ff9e22" stroke="#412611" stroke-width="2.5"/>
      <path d="M24 5 C28 0 34 2 35 6" stroke="#2d8c4e" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="24" cy="26" r="30" stroke="#d96b27" stroke-width="3"/>
      <line x1="46" y1="48" x2="64" y2="66" stroke="#d96b27" stroke-width="5" stroke-linecap="round"/>
    </g>
    <!-- Пунктир маршрута поиска -->
    <path class="alex-dash" d="M84 56 C135 66, 175 86, 200 72 C240 50, 268 104, 304 120" stroke="#d96b27" stroke-width="3" fill="none"/>
  </svg>`;
}

function labCartoonSvg() {
  return `<svg viewBox="0 0 380 310" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Мультяшная лаборатория НИИ и ботаники">
    <!-- Полнолуние и ретроградный Меркурий -->
    <circle cx="310" cy="72" r="28" fill="#ffe99a" stroke="#16213e" stroke-width="3"/>
    <circle cx="301" cy="64" r="5" fill="#e2c36b"/>
    <circle cx="320" cy="80" r="7" fill="#e2c36b"/>
    <g class="mercury-orbit">
      <ellipse cx="310" cy="72" rx="52" ry="18" stroke="#6effdf" stroke-width="2" stroke-dasharray="5 5"/>
      <circle cx="258" cy="72" r="8" fill="#ff9f87" stroke="#16213e" stroke-width="2"/>
    </g>
    <!-- Лабораторная колба с пузырьками -->
    <path d="M88 64 L126 64 L126 116 L166 208 C170 218 164 228 152 228 L62 228 C50 228 44 218 48 208 L88 116 Z" fill="#174d59" stroke="#6effdf" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M60 184 Q107 172 154 184 L164 210 C166 218 160 224 150 224 L64 224 C54 224 48 218 50 210 Z" fill="#6effdf" opacity=".78"/>
    <circle class="lab-bubble" cx="92" cy="176" r="7" fill="#d9fc72"/>
    <circle class="lab-bubble" cx="114" cy="168" r="5" fill="#fff"/>
    <circle class="lab-bubble" cx="104" cy="156" r="6" fill="#d9fc72"/>
    <!-- Горшок с джекфрутом/манго/авокадо/голубикой -->
    <polygon points="210,186 296,186 284,242 222,242" fill="#d97b48" stroke="#16213e" stroke-width="3"/>
    <rect x="204" y="176" width="98" height="14" rx="5" fill="#eb925b" stroke="#16213e" stroke-width="3"/>
    <path d="M253 176 C253 136, 252 118, 254 96" stroke="#80f29c" stroke-width="5" stroke-linecap="round"/>
    <path d="M253 142 C226 132, 214 114, 224 102 C240 108, 248 122, 253 142 Z" fill="#4ce08a" stroke="#16213e" stroke-width="2.5"/>
    <path d="M253 128 C280 118, 294 102, 282 90 C268 96, 258 110, 253 128 Z" fill="#caff66" stroke="#16213e" stroke-width="2.5"/>
    <circle cx="236" cy="154" r="6" fill="#6e8eff" stroke="#16213e" stroke-width="2"/>
    <circle cx="247" cy="158" r="6" fill="#6e8eff" stroke="#16213e" stroke-width="2"/>
    <!-- Табличка лаборатории -->
    <rect x="44" y="254" width="292" height="36" rx="10" fill="#ffffff18" stroke="#6effdf" stroke-width="2"/>
    <text x="190" y="277" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="800" font-family="sans-serif">НИИ ГЛ · КОСМОС · СОН · БОТАНИКА</text>
  </svg>`;
}

function bulbCartoonSvg() {
  return `<svg class="bulb-glow" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M48 14 C31 14 20 26 20 41 C20 51 26 59 33 65 L35 72 L61 72 L63 65 C70 59 76 51 76 41 C76 26 65 14 48 14 Z" fill="#ffe66d" stroke="#17162b" stroke-width="3.5"/>
    <rect x="36" y="72" width="24" height="12" rx="4" fill="#9fb0c7" stroke="#17162b" stroke-width="3"/>
    <path d="M40 46 L45 36 L51 36 L56 46" stroke="#d95d24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <line x1="48" y1="3" x2="48" y2="9" stroke="#ffe66d" stroke-width="3" stroke-linecap="round"/>
    <line x1="14" y1="22" x2="20" y2="26" stroke="#ffe66d" stroke-width="3" stroke-linecap="round"/>
    <line x1="82" y1="22" x2="76" y2="26" stroke="#ffe66d" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

function swallowSvg() {
  return `<svg viewBox="0 0 64 48" width="54" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 22 Q24 6 34 22 Q46 8 58 14 Q46 28 32 30 L16 42 L24 28 Z" fill="#ffc4e3" stroke="#fff" stroke-width="1.5"/>
  </svg>`;
}

function treeHtml(){
const rows=[1,2,3,4,5, 3,4,5,6,7,8, 5,6,7,8,9,10, 7,8,9,10,11,12,13],names=TEAM_NAMES.slice(),total=rows.reduce((a,b)=>a+b)
let txt='',lights='',idx=0,acc=0,used=0
for(let r=0;r<rows.length;r++){
 acc+=rows[r];let n=Math.round(names.length*acc/total)-used;used+=n
 for(let j=idx;j<idx+n;j++){
 const taken=names.slice(idx,j)
 if(taken.includes(names[j])){
 const k=names.findIndex((v,h)=>h>=idx+n&&!taken.includes(v)&&v.length<8)
 if(k>=0)[names[j],names[k]]=[names[k],names[j]]
 }}
 let row=names.slice(idx,idx+n);idx+=n
 let y=66+r*21.7,w=rows[r]*52+30
 let lengths=row.map(x=>[...x].reduce((sum,ch)=>sum+('жшщымюф'.includes(ch)?1.3:1),0)+.1),sum=lengths.reduce((a,b)=>a+b,0),x=(740-w)/2
 row.forEach((name,j)=>{let size=(w-10*(n-1))*lengths[j]/sum
 const cy=y-5*Math.pow(2*(j+.5)/n-1,2),color=['#fff3ac','#a8ffdf','#fffdf0','#d2fc84','#ffddb3'][(r+j*2)%5]
 txt+='<text class="firName" x="'+(x+size/2)+'" y="'+cy+'" fill="'+color+'" text-anchor="middle" textLength="'+Math.min(size,13*name.length)+'" lengthAdjust="spacingAndGlyphs" style="--wait:'+(r*.052+j*.025)+'s">'+name+'</text>'
 x+=size+10;if(j<n-1)lights+='<circle class="bauble" cx="'+(x-5)+'" cy="'+(cy-6)+'" r="2.7" fill="'+['#ffb095','#ffed78','#99eaff'][(r+j)%3]+'" style="animation-delay:-'+j*.31+'s"/>'})
}
return `<svg class="fir" viewBox="0 0 740 610" role="img" aria-label="Новогодняя ёлка из имён коллег"><defs><radialGradient id="aura"><stop stop-color="#00ba95" stop-opacity=".47"/><stop offset="1" stop-color="#00ba95" stop-opacity="0"/></radialGradient></defs><ellipse cx="370" cy="351" rx="364" ry="269" fill="url(#aura)"/><path fill="#034758" opacity=".62" d="M370 31L533 157L463 156L610 289L512 285L666 417L578 409L735 576Q370 598 5 576L162 409L74 417L228 285L130 289L277 156L207 157Z"/><path d="M350 575h40v32h-40z" fill="#ffc877" opacity=".65"/><path class="firStar" fill="#ffe582" d="M370 0l6 17 19 1-15 11 5 18-15-10-15 10 5-18-15-11 19-1z"/>${lights}${txt}</svg>`
}

function sheetItem(src, num, title, x, y, r, d) {
  return `<div class="nb-sheet" style="--x:${x}px;--y:${y}px;--r:${r}deg;--d:${d}s">
    <img src="${src}" alt="Вестник смены №${num}" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
    <div class="nb-sheet-fallback" hidden>
      <div><small style="letter-spacing:2px;text-transform:uppercase;color:#8a4522">ВЕСТНИК СМЕНЫ</small><h4 style="margin:6px 0;font-size:24px">Выпуск №${num}</h4></div>
      <div style="font-size:15px;line-height:1.35">${title}</div>
      <div style="font-size:12px;border-top:1px solid #8a6c40;padding-top:6px">Архив редакции · 2026</div>
    </div>
  </div>`;
}

const SCENES = [
  // 01. ОБЛОЖКА
  () => `<div class="cover-scene">
    <div>
      <div class="cover-edition-pill">✳ Новогодняя газета · Выпуск 2026</div>
      <h1 class="cover-title">Вестник <em>смены</em></h1>
      <div class="cover-year-block">
        <div class="cover-year">2026</div>
        <div class="cover-tagline">Истории, люди и события нашей горячей линии</div>
      </div>
      <p class="cover-lead">Целый год голосов, неожиданных вопросов, оговорок и настоящей поддержки, которую мы дарили покупателям и друг другу.</p>
      <button class="go" data-go="1">Открыть выпуск ↓</button>
    </div>
    <div class="cover-art-wrap in"><div class="cover-paper"><img src="${PHOTOS[0]}" alt="Первый выпуск Вестника"><img src="${PHOTOS[8]}" alt="Пятый выпуск Вестника"></div></div>
  </div>`,

  // 02. ГОД В ЦИФРАХ (статистика + рекорды, без среднего и без кнопки "Ещё цифры")
  () => `<div class="yearshow"><div class="ys-topbar"><span>Год в цифрах и рекордах</span><button class="ys-skip">Все цифры</button></div><div class="ys-stage"><div class="ys-decor"></div><div class="ys-center"><div class="ys-num"></div><div class="ys-label"></div><div class="ys-note"></div></div></div><div class="ys-summary" hidden><div class="wr-head"><span>ВЕСТНИК / ИТОГИ 2026</span><span>182 смены ✳</span></div><div class="wr-main"><div class="wr-msg"><div class="wr-kicker">Нам всегда было о чём поговорить.</div><strong data-count="131032">0</strong><div class="wr-label">сообщения в чате</div><div class="wr-note">За 177 смен · последняя неполная</div></div><div class="wr-love"><div class="wr-hearts"><i>♥</i><i>♥</i><i>♥</i><i>♥</i><i>♥</i></div><strong data-count="276479">0</strong><div class="wr-label">сердечек</div><div class="wr-note">70,5% от 392 315 реакций</div></div></div><div class="wr-bottom"><div class="wr-stickers"><strong data-count="3275">0</strong><span>стикеров</span><small>И ещё 1 333 анимации</small></div><div class="wr-night"><strong data-count="5672">0</strong><span>фотографии</span></div><div class="wr-record"><span>ПИК ПЕРЕПИСКИ</span><strong data-count="1321">0</strong><span>сообщение за день</span></div></div><div class="wr-legends"><div class="wr-legend-head">ЛЕГЕНДАРНЫЕ ЦИФРЫ</div><div class="wr-legend-grid"><div><b data-count="98">0</b><span>звонков в истории из № 4</span></div><div><b data-count="57">0</b><span>крышек перед закрытием магазина</span></div><div><b data-count="152">0</b><span>сообщения про Кофемана</span></div></div></div></div></div>`,

  // 03. ПОКА ВЫ НА ЛИНИИ
  () => `
  <h1>Пока вы <em>на линии</em></h1>
  <div class="on-line-layout">
    <div class="event-card featured in">
      <div>
        <span class="event-tag">Новоселье</span>
        <h3 style="margin-top:8px;font-size:26px">${ico("headset")}Переезд на новую телефонию</h3>
        <p>Осенью смена перешла на новую звонилку. Вместе искали пропущенные, открывали веб-версию и делились подсказками в чате. А у одного коллеги был свой план:</p>
      </div>
      <div class="mini-chat">
        <div class="mini-bubble">«Привет, коллеги! У нас большие перемены — мы переезжаем на новую телефонию!»</div>
        <div class="mini-bubble alt">«А я хотел в двух звонилках в доступе остаться...»</div>
        <div class="mini-bubble">«Поздравляю нас с тем, что мы наконец-то переехали на новую телефонию 📞»</div>
      </div>
    </div>
    <div class="event-card in">
      <span class="event-tag">Реалити «Вестника»</span>
      <h3>${ico("tree-palm")}Ставка на любовь. ГЛ</h3>
      <p>Три пары коллег на вымышленном острове: в чате уже просили новую серию.</p>
      <div class="island-list">
        <div class="island-row"><b>Карина и Саша:</b> «Саш, иди скажи им, из какой я семьи!»</div>
        <div class="island-row"><b>Катя и Кирилл:</b> главные конкуренты и мастера интриг</div>
        <div class="island-row"><b>Даша и Андрей:</b> «Я вас всех уволю, и мы выиграли!»</div>
      </div>
    </div>
    <div class="event-card in">
      <span class="event-tag">Справочная</span>
      <h3>${ico("search")}Проект «ВкусВиллПоиск»</h3>
      <p>Покупательница спросила, что такое «совесть» по Пришвину и по Далю, а потом уточнила, продаются ли дневники Пришвина. Через три дня другого оператора спросили уже про цену томиков.</p>
    </div>
    <div class="event-card in">
      <span class="event-tag">Смены и соседи</span>
      <h3>${ico("phone-call")}Один час, один звонок</h3>
      <p>«Вышла на час на работу, уже полчаса слушаю покупателя. Возможно, это будет один звонок за час 😂». А в другой день коллега сообщила: «У меня залогинился сосед с дрелью, обещал за 10 минут управиться».</p>
    </div>
    <div class="event-card in">
      <span class="event-tag">Узнаваемые голоса</span>
      <h3>${ico("heart")}Возвращение и обед</h3>
      <p>В первый рабочий день после декрета постоянный покупатель узнал коллегу по голосу и обрадовался встрече. А Наталье прямо во время обеда позвонили из ВкусВилла — предложить работу во ВкусВилле.</p>
    </div>
  </div>`,

  ()=>`<h1>Новости <em>нашего городка</em></h1><div class="townPress"><div class="news-clip in brief"><div class="briefBody"><div class="badge">●　Сводка с маршрута</div><h3>За персиками — вплавь</h3><p>В городке открыли навигацию. На карте курьер оказался посреди воды. Диспетчерская немедленно объяснила манёвр:</p><blockquote>«Бежал по воде из Турции, чтоб вкусные персики привезти».</blockquote><p>Тем временем на другом маршруте уточнили время прибытия. Курьер ответил с запасом:</p><blockquote>«Примерно месяцев через 5–6 в лучшем случае».</blockquote></div><details><summary>Раскрыть маршруты ↗</summary><div class="clip-more">• Торт оставили в снегу у калитки.<br>• Курьер привёз торты к чужой двери — сосед принял и оплатил.<br>• Вплавь за персиками: «бежал по воде из Турции, чтоб вкусные персики привезти».<br>• Анне на прощание: «Все, давайте горячая линия, холодная линия вас поняла, обнял».<br>• Прогноз курьера: «примерно месяцев через 5–6 в лучшем случае».</div></details></div><div class="newsList"><div class="news-clip in brief"><div class="briefBody"><h3>Кошачий отдел кадров</h3><p>Кресло оператора заняла пушистая директриса. Кандидаты по акции «Приведи друзей» уже требуют принять их без очереди.</p></div><details><summary>Подробности из чата ↗</summary><div class="clip-more">• Екатерине кот подпевал прямо во время разговора. Анна предупредила: «Отбегу на пять минут, кот решил что ему не понравился обед и он делает возврат🥲».<br>• «берете на работу? можно оплачивать ей кормом?»<br>• «у меня два по акции приведи друзей, мы без очереди»<br>• А однажды покупатель мяукал на линии, пытаясь вернуть отменённый заказ: в чате предложили «допустим мяу».</div></details></div><div class="news-clip in brief"><div class="briefBody"><h3>Шесть скидок</h3><p>Операторы нашли способ разобраться в шести скидках. «Пока объясняешь — до самого медленно доходит».</p></div><details><summary>Реакции смены ↗</summary><div class="clip-more">• «А это мы прочитая пост в лояльности, пытаемся объяснить правила покупателю»<br>• «клянусь, я так в прошлую смену объясняла 6 скидок, 1 в 1»<br>• «пока объясняешь — до самого медленно доходит»</div></details></div><div class="news-clip in brief"><div class="briefBody"><h3>Кухонный фитнес</h3><p>В городе открылся спортзал. Силовая тренировка начинается с кнопки чайника, а йогой занимаются на табуретке.</p></div><details><summary>Весь комплекс ↗</summary><div class="clip-more">01 Силовая: нажать кнопку чайника. 02 Закаливание: открыть балкон на две минуты. 03 Моторика: вскрыть чайный пакетик и дождаться заварки. 04 Йога: сесть на табуретку. 05 На линии: 12 часов на пальцы и связки.</div></details></div><div class="news-clip in brief"><div class="briefBody"><h3>Мама и розыгрыш</h3><p>Мама попросила устроить сыну «выигрыш». Пока решали, можно ли выдать приз, в чате выстроилась очередь в родственники.</p></div><details><summary>Чем закончилось ↗</summary><div class="clip-more">Пришёл ответ: «Порывы мамы достойны аплодисментов, но как-то без нас)». Розыгрыш решили не проводить.</div></details></div><div class="news-clip in brief"><div class="briefBody"><h3>Короткой строкой</h3><p>Камбала вместо мороженого. Пакет под колёсами КамАЗа. Поддержка уже надевает куртки и выезжает.</p></div><details><summary>Ещё 13 историй ↗</summary><div class="clip-more">• Покупательница рассказала, что внук видит из окна наших курьеров и называет их «зелёные ниндзя».<br>• Вместо мороженого привезли мороженую камбалу. По температуре всё сошлось.<br>• Курьеру сказали, что поддержка сама разберётся с перепутанными заказами. В чате уже представили, как операторы надевают куртки и едут менять пакеты.<br>• Наталья хотела узнать, где курьер, но нажала на свою геолокацию. Карта показала, что Наталья работает в Кремле. Она тут же пообещала решить вопрос с уборкой снега в Москве.<br>• Илья позвонил курьеру: «Где пакет?» — «Я его уронил и по нему проехал камаз».<br>• Мама куратора позвонила на ГЛ: сын забыл рабочий телефон.<br>• Вероника с покупателем так долго желали друг другу хорошего дня, что понадобилось стоп-слово.<br>• Вместо салата приехали сыр и индейка — и всё устроило.<br>• Покупатель захотел работать в чате, чтобы начислять себе бонусы.<br>• 9 пакетов и две майки в инструкции к заказу.<br>• Нашли пельменного мастера и обсуждали плиту.<br>• Вопрос о цене икры горбуши и об инвестициях на макаронах.<br>• «Руслан, вы у нас вчера машинку делали посудомоечную?»</div></details></div></div></div>`,
()=>`<h1>Георгий Победоносец <em>— Дело №120</em></h1>
<div class="caseDesk"><div class="profile in"><div class="badge">Архив редакции　 /　Легенда смены</div>
<div class="orbit">${georgyCartoonSvg()}</div>
<div class="direct">«У меня же 4 руки и 2 софтфона, ты забыла?»</div>
<div class="byline">Георгий　•　из переписки смены</div></div>
<div class="trail">
<div class="in"><b>01</b><div><h3>Редакция открывает дело</h3>В городке завёлся человек, которому, по всем расчётам, не хватает двух рук. Георгий принимает звонки, проверяет стажёров и ещё успевает найти у них ошибки.</div></div>
<div class="in"><b>02</b><div><h3>Свидетельница не уверена, что он человек</h3>«Он был моим наставником месяц… и ошибки мои находил и кучу звонков брал. Мне кажется там не человек 🤣»</div></div>
<div class="in"><b>03</b><div><h3>Кто тогда берёт трубку?</h3>У Алексея есть версия. Георгия придумали, чтобы остальные старались лучше. «Это ии-мотиватор для нас». По другой версии, за кадром трудятся 120 помощников. Так у дела появился номер.</div></div>
<div class="in"><b>04</b><div><h3>Следствие не спит</h3>Александр провёл проверку и обнаружил опыт и концентрацию. Волшебную палочку пока не нашли. Следствие не смыкает глаз.</div></div>
<div class="solved in"><strong>ДЕЛО ЗАКРЫТО</strong><span>Георгий: «Спасибо за вашу службу, товарищ!»</span></div>
</div></div>`,
()=>`<h1>Легенды <em>горячей линии</em></h1><div class="legendSpread">
<div class="portrait coffeePrint in"><div class="badge">01　 /　Хроника звонков</div><h2>Кофеман</h2>
<div class="statline"><strong>152</strong> сообщения с упоминанием Кофемана</div><div class="coffeeQuotes"><div><b>Кофе</b> «слышит имя оператора и сбрасывает 😆 ищет новую жертву»</div><div><b>Пиво</b> «кофеман на пиво перешел»</div><div><b>Сыр</b> «теперь с тертым, съеденным сыром))»</div><div><b>Дежавю</b> «…что я первый раз об этом слышу, а он впервые рассказывает 😂»</div><div><b>Пельмени</b> «кофеман с пельменями снова звонит... не сдается»</div><div><b>Немецкое пиво</b> «…немецкое .горчит говорит. может с жигулями перепутал) или с зернами кофейными»</div><div><b>Творог</b> «опа, кофеман с творогом теперь»</div><div><b>Масло</b> «хочет возврат за сливочное масло))»</div></div></div>
<div class="portrait shopPrint in"><div class="badge">02　 /　Товарный поиск</div><h2>Александр</h2><div class="tagline">«Филе бедра»</div>
<p>Поисковая служба городка снова на связи. Её постоянного клиента Александра в редакции узнают по главной примете — куриному бедру.</p>
<blockquote>«Александр всего 6 минут сегодня меня гонял по товарам 😁»</blockquote>
<p>Когда в городке решили, что поиски наконец закончились, в редакцию поступила новая сводка.</p>
<blockquote>«Господи Александр ищет самую свежую морковь»</blockquote></div>
<div class="portrait poemPrint in"><div class="badge">03　 /　Литературная полоса</div><h2>Тамара</h2>
<p>У одних звонков есть номер обращения. У звонков Тамары теперь есть собственная баллада.</p>
<p>Первую заявку на литературную обработку приняли прямо в чате:</p>
<blockquote>«Ребят, я попросила гпт чат сочинить стихотворение про Тамару)))»</blockquote>
<p>И вот уже в первом номере газеты красуется заголовок «Баллада о Тамаре».</p>
<div class="folioG">✳　Архив «Вестника»　/　№ 01</div></div></div>`,
  // 07. А ЭТО ТОЧНО ГОРЯЧАЯ ЛИНИЯ? (авто-реплики)
  () => `
  <h1>А это точно <em>горячая линия?</em></h1>
  <div class="comic-grid">
    <div class="comic-panel in">
      <div class="comic-head"><span class="comic-avatar">${ico("phone-call")}</span>Не туда попали</div>
      <div class="speech" style="--d:.2s">— Выясняем, куда делся мой заказ...</div>
      <div class="speech op" style="--d:.8s">— Сейчас всё проверим!</div>
      <div class="speech" style="--d:1.4s">— Подождите... а это Бургер Кинг?</div>
    </div>
    <div class="comic-panel in">
      <div class="comic-head"><span class="comic-avatar">${ico("heart")}</span>Семейный статус</div>
      <div class="speech" style="--d:.35s">— Скажите, а вы замужем?</div>
      <div class="speech op" style="--d:.95s">— Да, замужем.</div>
      <div class="speech" style="--d:1.55s">— Если вы не разведётесь, вы мне ничем не поможете!</div>
    </div>
    <div class="comic-panel in">
      <div class="comic-head"><span class="comic-avatar">${ico("calendar-days")}</span>Дата рождения картофеля</div>
      <div class="speech op" style="--d:.5s">— Подскажите, пожалуйста, дату рождения... картофеля!</div>
      <div class="speech" style="--d:1.15s">Оператор случайно назвала дату изготовления датой рождения.</div>
    </div>
    <div class="comic-panel in">
      <div class="comic-head"><span class="comic-avatar">${ico("sprout")}</span>Цветы важнее курьера</div>
      <div class="speech" style="--d:.65s">Покупательница так увлеклась пересадкой домашних цветов, что совершенно забыла о приезде курьера.</div>
      <div class="speech op" style="--d:1.25s">К тому моменту заказ уже час как отменили.</div>
    </div>
    <div class="comic-panel in">
      <div class="comic-head"><span class="comic-avatar">${ico("cooking-pot")}</span>Лёгкий обед</div>
      <div class="speech" style="--d:.8s">— Я заказала полноценный обед, а в пакете лежат только влажные салфетки!</div>
      <div class="speech op" style="--d:1.4s">Щёчки и салат закончились — курьер вёз только салфетки.</div>
    </div>
    <div class="comic-panel in">
      <div class="comic-head"><span class="comic-avatar">${ico("mic-vocal")}</span>Неожиданный собеседник</div>
      <div class="speech" style="--d:.45s">— Отмените заказ.</div><div class="speech op" style="--d:.85s">— Передам курьеру!</div><div class="speech" style="--d:1.25s">— Это я курьер!</div>
    </div>
  </div>`,

  // 08. СЛОВАРЬ НАШЕЙ СМЕНЫ
  () => `
  <h1>Словарь <em>нашей смены</em></h1>
  <div class="dict-grid">
    <div class="dict-card hero-word in">
      <div>${bulbCartoonSvg()}</div>
      <div>
        <div class="dict-term">«Горячая лампочка»</div>
        <p style="margin-top:6px"><b>Альбина</b> рассказала, что вместо «горячая линия» произнесла <b>«горячая лампочка»</b>, а попрощалась словом <b>«здравствуйте»</b>.</p>
      </div>
    </div>
    <div class="dict-card in">
      <div class="dict-term">«С помидорами»</div>
      <p>Александр: «Чуть покупателю не сказал вместо Спасибо — С помидорами )))» До самого витаминного прощания года оставалась секунда.</p>
    </div>
    <div class="dict-card in">
      <div class="dict-term">«Сегодня меня зовут Альбина»</div>
      <p>Альбина задумалась о том, что ей никто не отвечает, и вместо обычного приветствия сказала: «Здравствуйте, сегодня меня зовут Альбина».</p>
    </div>
    <div class="dict-card in">
      <div class="dict-term">«Ладно, возвращайте очками тогда»</div>
      <p>покупательница изобрела собственную единицу расчёта вместо бонусов.</p>
    </div>
    <div class="dict-card in">
      <div class="dict-term">«Вань, ты или не ты?»</div>
      <p>Разговор начался с «Вань, привет». Оператор переспросил — и у звонящего возникло сомнение.</p>
    </div>
    <div class="dict-card in">
      <div class="dict-term">«Из даркнета… ой, из даркстора!»</div>
      <p>Так представился Аделе сотрудник доставки. И ещё в нашем словаре остались «уверенные кабачки» вместо уваренных.</p>
    </div>
  </div>`,

  // 09. ЛИТЕРАТУРНАЯ И НАУЧНАЯ РЕДАКЦИЯ (без 9 фраз Тамары!)
  () => `
  <h1>Литературная <em>и научная</em> редакция</h1>
  <div class="lab-lit-split">
    <div class="lab-stage in">
      ${labCartoonSvg()}
      <p style="margin:10px 0 0;font-size:14px;color:#bdeef0;line-height:1.35">«Научный институт горячей линии» — художественная редакционная рубрика, объединившая ботанику на подоконнике, космические наблюдения и поэзию.</p>
    </div>
    <div class="lab-notes-grid">
      <div class="lab-note lit-accent in">
        <h3>${ico("heart")}Прощение за стихотворение</h3>
        Покупатель предложил простить горячую линию в обмен на стихи. <b>Элина</b> прочитала стихотворение — и покупатель её простил.
      </div>
      <div class="lab-note lit-accent in">
        <h3>${ico("glasses")}Угадай автора!</h3>
        Покупательница попросила Сашу назвать автора стихотворения по одной строчке.
      </div>
      <div class="lab-note lit-accent in">
        <h3>${ico("sparkles")}Поэзия от ИИ</h3>
        В рабочем чате появилось сообщение: <i>«Ребят, я попросила гпт чат сочинить стихотворение про Тамару)))»</i>.
      </div>
      <div class="lab-note in">
        <h3>${ico("microscope")}Космос и дневной сон</h3>
        Коллеги обсуждали <b>полнолуние, магнитные бури и ретроградный Меркурий</b>. А <b>Оксана</b> предложила стать участником исследования влияния дневного сна на сотрудника.
      </div>
      <div class="lab-note in">
        <h3>${ico("sprout")}Ботаника на подоконнике</h3>
        Коллеги выращивали <b>джекфрут, авокадо, манго и голубику</b>. Из нескольких косточек джекфрута взошли десятки ростков. Выжил и прижился один!
      </div>
      <div class="lab-note in">
        <h3>${ico("cooking-pot")}Пищевые гипотезы</h3>
        Гипотеза из чата: «Замороженное не может быть просроченным» (жёлтое молоко), спор о варке сосисок в оболочке и просьба разрезать огурец до заказа.
      </div>
    </div>
  </div>`,

  // 10. ЖИЗНЬ МЕЖДУ ЗВОНКАМИ (не список дней рождения!)
  () => `
  <h1>Жизнь <em>между звонками</em></h1>
  <div class="life-collage">
    <div class="polaroid in" style="--r:-1.5deg">
      <h3>Детство</h3>
      <p>Коллектив устроил тёплый флешмоб с детскими фотографиями — узнавали друг друга по архивным кадрам.</p>
    </div>
    <div class="polaroid mint in" style="--r:1.2deg">
      <h3>Встречи вживую</h3>
      <p>Сотрудники из разных городов выбирались на живые встречи — развиртуализация смены удавалась на славу.</p>
    </div>
    <div class="polaroid lav in" style="--r:-1deg">
      <h3>Первые дни новичков</h3>
      <p>Алина без наставника: «…будет very много вопросиков. Заранее sorry. Ничего, что я по-английски?»</p>
    </div>
    <div class="polaroid peach in" style="--r:1.4deg">
      <h3>Ладога и утро</h3>
      <p>Мини-отпуска хватило на палатки у Ладожского озера — и утром коллегам досталось «немного красивого и теплого».</p>
    </div>
    <div class="polaroid peach in" style="--r:1deg">
      <h3>Минск в грозу</h3>
      <p>Женя поднялась почти на самую высокую точку Минска прямо в грозу. Было волнительно, но с компанией повезло.</p>
    </div>
    <div class="polaroid in" style="--r:-1.2deg">
      <h3>Балкон и огурцы</h3>
      <p>Дарья два года мечтала о переезде — и на новом балконе уже созрел первый собственный урожай огурцов.</p>
    </div>
    <div class="polaroid mint in" style="--r:1.3deg">
      <h3>Питомцы и бег</h3>
      <p>У Екатерины кот спел во время звонка. А у Анны коту не понравился обед, и он «делает возврат». Екатерина начала бегать, а Ксения провела первое лето без единого купания.</p>
    </div>
    <div class="polaroid lav in" style="--r:-1deg">
      <h3>Египет и замок</h3>
      <p>Оксана успела съездить в Египет и много рисовала. У Алексея летом были замок, реконструкторы и бои на железе.</p>
    </div>
  </div>`,

  // 11. БОЛЬШЕ ЧЕМ ОПЕРАТОР (2 кошелька отдельно, без придуманных результатов)
  () => `
  <h1>Больше чем <em>оператор</em></h1>
  <div class="kind-grid">
    <div class="kind-card in">
      <h3>${ico("heart")}Забота о питомце</h3>
      Даша помогла пожилой покупательнице найти магазины, где продаётся специальный корм для собаки после операции.
    </div>
    <div class="kind-card in">
      <h3>${ico("phone-call")}Разговор по душам</h3>
      Полина помогла покупательнице разобраться в приложении. «А может вы мне потом еще позвоните просто так? Понравилось с вами разговаривать» 😅</div>
    <div class="kind-card in">
      <h3>${ico("search")}Кошелёк нашёл хозяйку</h3>
      Оксана помогла найти владелицу потерянного кошелька — по карте ВкусВилла, которая лежала внутри.
    </div>
    <div class="kind-card in">
      <h3>${ico("sparkles")}Ещё один кошелёк</h3>
      Родион обратился за советом к Даше и впоследствии подтвердил, что помог найти владельца другого потерянного кошелька.
    </div>
    <div class="kind-card in">
      <h3>${ico("headset")}Помощь с оплатой</h3>
      Коллега помогла покупателю разобраться со способом оплаты в приложении.
    </div>
    <div class="kind-card in">
      <h3>${ico("gift")}Засахарившийся мёд</h3>
      Оператор подробно объяснила покупательнице особенности засахарившегося мёда — и разговор закончился положительно.
    </div>
    <div class="kind-card in">
      <h3>${ico("pin")}Забота в больнице</h3>
      Покупательница оказалась в больнице, куда курьеров не пропускали. Катя помогала организовать передачу заказа.
    </div>
    <div class="kind-card in">
      <h3>${ico("cat")}Кошка нашлась!</h3>Во время доставки у покупательницы выбежала кошка. Коллега так переживала, что перезвонила узнать, как дела. И принесла в чат добрую весть — кошка нашлась!</div>
<div class="kind-card in"><h3>Промокод нашёлся</h3>Коллеги подсказали путь через новости под детским клубом. Итог поисков: «у меня этого по прежнему нет, а покупатель нашла)»</div><div class="kind-card in"><h3>Вместо «Всего доброго»</h3>Жене вместо «Всего доброго» сказали «Обнимаю». За четыре года на линии она услышала такое впервые.</div>  </div>`,

  // 12. СПАСИБО ЗА ВАШУ РАБОТУ (эмоциональная кульминация)
  () => `
  <h1>Спасибо <em>за вашу работу</em></h1>
  <div class="thanks-stage">
    <div class="thanks-main-card in">
      <span class="event-tag" style="background:#ffc4e3;color:#2c1224">Слова покупателей</span>
      <h3 style="color:#ffc4e3;margin-top:10px;font-size:24px">Большая благодарность покупательницы</h3>
      <div class="thanks-quotes-big" id="thanks-cycle">
        <blockquote>«я хожу с тростью и вы мне очень помогаете ❤️ вы всегда на связи, все время даете сообщения, во сколько будет заказ, кто принесет»</blockquote>
        <blockquote>«Я просто ОБНИМАЮ ВАС ВСЕХ»</blockquote>
        <blockquote>«Спасибо, вы ласточки»</blockquote>
      </div>
      <p style="margin:8px 0 0;font-size:15.5px;color:#ffe6f2">Женя поделилась благодарностью в чате.</p>
    </div>
    <div class="thanks-side">
      <div class="thanks-milestone in">
        <h3>Московское общество слепых</h3>
        <p style="margin:0;font-size:16px">Коллективу нашей поддержки передали искреннюю благодарность от Московского общества слепых.</p>
      </div>
      <div class="thanks-milestone in">
        <h3>Слова врача</h3>
        <p style="margin:0;font-size:16px">«я сама врач и мы так не умеем ... всегда вас ставлю в пример ... я бы всех вас забрала себе»</p>
      </div>
      <div class="thanks-wall-mini">
        ${THANKS_QUOTES.slice(0, 4).map(q => `<div class="thanks-note-mini in">«${q}»</div>`).join("")}
      </div>
    </div>
  </div>`,

  // 13. Благодарности
()=>`<div class="honour"><div><small>Нашим лидерам</small><h1>Куда внести<br><em>благодарность?</em></h1><p>Обычно с таким вопросом мы идём к вам. Сегодня сами знаем, кому её адресовать.</p><p>Спасибо за помощь в сложных обращениях, за терпение, поддержку и готовность прийти на помощь. Спасибо, что на протяжении всего года были рядом с нами.</p></div>
<div class="leader-polish"><small>Лидеры смены</small><div class="love">${PERMANENT_LEADERS.map(x=>'<b class="in">'+x+'</b>').join('')}</div><br><small>Наши временные лидеры</small><div class="love">${TEMP_LEADERS.map(x=>'<b class="in">'+x.name+'</b>').join('')}</div></div></div>`,
  // 14. КАК ПОЯВИЛСЯ ВЕСТНИК
  () => `
  <h1>Как появился <em>Вестник</em></h1>
  <div class="nb-layout">
    <div>
      <div class="nb-quote in">Всё началось с сообщения в чате. Собрал яркие моменты месяца, сделал «Вестник» и предложил выпускать его регулярно, если зайдёт.</div>
      <div class="nb-bubbles">
        <div class="nb-bubble in">Коллега предложила распечатать газету и повесить в офисе на самом видном месте.</div>
        <div class="nb-bubble in">«Тебе статьи надо писать идти…» <small>— Алексей</small></div>
        <div class="nb-bubble in">«Репортер!» <small>— Андрей</small></div>
        <div class="nb-bubble in">«Это самый лучший вестник из всех…» <small>— Карина</small></div>
        <div class="nb-bubble in" style="grid-column:span 2">«А я это упустила))) Вот из вестника узнала»</div>
      </div>
      <div class="editions-strip">
        <div class="edition-step in"><strong>01</strong><span>Дебют</span></div>
        <div class="edition-step in"><strong>02</strong><span>Легенды</span></div>
        <div class="edition-step in"><strong>03</strong><span>Поиск</span></div>
        <div class="edition-step in"><strong>04</strong><span>Переезд</span></div>
        <div class="edition-step in"><strong>05</strong><span>Бинго</span></div>
      </div>
      <p style="font-size:16px;margin:10px 0 0;opacity:.9">Всего вышло пять выпусков — из идеи в чате выросла целая летопись нашей смены.</p>
    </div>
    <div class="nb-fan">
      ${sheetItem(PHOTOS[0], 1, "Июльские открытия и первые легенды смены", -105, -20, -10, 0)}
      ${sheetItem(PHOTOS[1], 2, "Августовские расследования и истории линии", -45, -4, -4, 0.15)}
      ${sheetItem(PHOTOS[4], 3, "Сентябрьские добрые дела и находки", 15, 8, 2, 0.3)}
      ${sheetItem(PHOTOS[6], 4, "Октябрьский переезд и оговорки", 75, 18, 8, 0.45)}
      ${sheetItem(PHOTOS[8], 5, "Декабрьский выпуск перед Новым годом", 125, 28, 14, 0.6)}
    </div>
  </div>`,

  () => `<div id="game-slot" style="position:absolute;inset:0"></div>`,
  // 15. РУЛЕТКА (сохранена исходная механика)
  () => `<div class="split">
    <div>
      <small class="kicker">Новогодняя рулетка</small>
      <h1>Что тебя ждёт<br><em>в 2027 году?</em></h1>
      <h3 id="result" aria-live="polite"></h3>
      <button class="go" id="again">Крутить ещё</button>
    </div>
    <div class="reel"><div class="strip" aria-hidden="true"></div></div>
  </div>`,

  // 16. ЭТОТ ГОД СДЕЛАЛИ ВЫ
  () => `<div class="finale-split">
    <div class="finale-text">
      <small class="kicker">С Новым годом, коллеги!</small>
      <h1>Этот год<br><em>сделали вы</em></h1>
      <div class="wish-window"><div class="wish-crawl"><p>За каждой цифрой, за каждым звонком, за смешной оговоркой, историей помощи и тёплой благодарностью в 2026 году стояли настоящие люди.</p>
      <p>Вы поддерживали друг друга в самые загруженные часы, шутили в чате, находили нужные слова и оставались рядом, когда это было важнее всего.</p>
      <p>Пусть в 2027-м будет больше спокойных смен, времени на близких, поездок, о которых мечтали, и чая, который вы успеете допить горячим.</p>
      <div class="finale-sign">С Новым годом, команда! ✦</div></div></div>
    </div>
    <div>${treeHtml()}</div>
  </div>`
];

const $ = (s) => document.querySelector(s);
const root = $("main");
const actPill = $("#act-pill");
const btnUp = $("#up");
const btnDown = $("#down");
const btnFull = $("#full");
const btnSound = $("#sound");
const volRange = $("#volume");

const slow = matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = -1;
let lockUntil = 0;
let token = 0;
let soundOn = true;
let volume = 0.40;
let lastWish = -1;

function lazyAudio(src){const a=new Audio();a.preload="none";a.src=src;return a;}
const music = lazyAudio(AUDIO_PATHS.music);
music.loop = true;
music.volume = volume;

const effects = AUDIO_PATHS.effects.map((src) => lazyAudio(src));
const bell = lazyAudio(AUDIO_PATHS.bell);

function startMusic() {
  if (soundOn && music.paused && !document.hidden) {
    music.play().catch(() => {});
  }
}

function playEffect(i) {
  if (!soundOn || !volume || document.hidden) return;
  const a = effects[i % effects.length];
  effects.forEach((x) => {
    if (x !== a) x.pause();
  });
  a.currentTime = 0;
  a.volume = Math.min(1, volume * 0.38);
  a.play().catch(() => {});
}

function playBell() {
  if (!soundOn || !volume || document.hidden) return;
  bell.volume = Math.min(1, volume * 0.22);
  bell.currentTime = 0;
  bell.play().catch(() => {});
}

function spin() {
  const strip = $("article:not(.leave) .strip");
  if (!strip) return;
  const art = strip.closest("article");
  const resultEl = art.querySelector("#result");
  const btn = art.querySelector("#again");

  let v = Math.floor(Math.random() * WISHES.length);
  if (v === lastWish) v = (v + 1) % WISHES.length;
  lastWish = v;

  btn.disabled = true;
  resultEl.textContent = "Крутим…";

  strip.innerHTML = Array.from({ length: 22 }, (_, i) => {
    const label = i === 20
      ? WISH_LABELS[v]
      : WISH_LABELS[Math.floor(Math.random() * WISH_LABELS.length)];
    return `<div class="${i === 20 ? "winner" : ""}">${label}</div>`;
  }).join("");

  strip.getAnimations().forEach(a=>a.cancel());const anim = strip.animate(
    [{ transform: "translateY(0)" }, { transform: "translateY(-2090px)" }],
    { duration: slow ? 1 : 2300, easing: "cubic-bezier(.15,.55,.18,1)", fill: "forwards" }
  );

  anim.onfinish = () => {
    if (!strip.isConnected || art.classList.contains("leave")) return;
    resultEl.innerHTML = `<small>${WISH_LABELS[v]}</small>${WISHES[v]}`;
    btn.disabled = false;
    playEffect(0);
  };
}

function animateCounters(container, id) {
  container.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    if (slow || Number.isNaN(target)) {
      el.textContent = target.toLocaleString("ru-RU").replace(/(\d)(?=\d{3}$)/,"$1 ");
      return;
    }
    const start = performance.now();
    const duration = 650;
    function tick(now) {
      if (token !== id || !el.isConnected) return;
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("ru-RU");
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

function yearShow(art,id){
 const box=art.querySelector('.yearshow'),stage=box.querySelector('.ys-stage'),summary=box.querySelector('.ys-summary'),button=box.querySelector('.ys-skip');let timer;const slides=[[182, "смены", "По годовому графику", "#38236c", "#d9fc72", "▦"], [131032, "сообщения", "За 177 смен, последняя неполная", "#103b3d", "#70f5d8", "✉"], [392315, "реакций", "На сообщения нашей смены", "#392354", "#ffd0a0", "✦"], [276479, "сердечек", "Реакции ❤️", "#572040", "#ffb2d5", "♥"], [5672, "фотографии", "В переписке", "#30305e", "#d9c9ff", "▧"], [3275, "стикеров", "В переписке", "#6a3b22", "#ffe29a", "★"], [1333, "анимации", "GIF и анимации", "#174b50", "#a0ffdf", "◈"], [1321, "сообщение за день", "Максимум за день", "#44305e", "#ffdc91", "▥"], [98, "звонков", "Из хроники четвёртого номера", "#583029", "#ffce99", "☎"]];let n=0;
 function finish(){clearTimeout(timer);if(token!==id)return;stage.hidden=true;summary.hidden=false;button.textContent="Ещё раз";box.style.setProperty('--ysbg','#201833');box.style.setProperty('--ysink','#fff');animateCounters(summary,id);elapsed=0;limit=3150;}
 function step(){if(token!==id)return;if(n>=3){finish();return;}const [v,label,note,bg,ink,glyph]=slides[[0,1,3][n++]];box.style.setProperty('--ysbg',bg);box.style.setProperty('--ysink',ink);stage.classList.remove('ys-enter');void stage.offsetWidth;stage.classList.add('ys-enter');const num=stage.querySelector('.ys-num');num.dataset.count=v;stage.querySelector('.ys-label').textContent=label;stage.querySelector('.ys-note').textContent=note;stage.querySelector('.ys-decor').innerHTML=Array.from({length:12},(_,i)=>`<span class="ys-glyph" style="--x:${(i*37)%94}%;--y:${(i*23)%90}%;--r:${i*17}deg;--d:${i*.2}s;font-size:${36+i*3}px">${glyph}</span>`).join('');animateCounters(stage,id);let left=1950;const advance=()=>{if(id!==token)return;if(playing&&!document.hidden)left-=100;if(left<=0)step();else timer=setTimeout(advance,100)};timer=setTimeout(advance,100);}
 button.onclick=()=>{if(summary.hidden){finish();}else{playing=true;showMode();n=0;summary.hidden=true;stage.hidden=false;button.textContent='Все цифры';step();}};if(slow||!playing)finish();else step();
}
function addFireworks(article) {
  if (slow) return;
  const coords = [
    [10, 18], [84, 22], [18, 76], [90, 72], [54, 10]
  ];
  const html = coords.map(([bx, by], k) => {
    const rays = Array.from({ length: 16 }, (_, j) =>
      `<i style="--angle:${j * 22.5}deg;--dist:${58 + (j % 4) * 16}px"></i>`
    ).join("");
    return `<div class="burst" style="--bx:${bx}%;--by:${by}%;--bd:${k * 1.4}s">${rays}</div>`;
  }).join("");
  article.insertAdjacentHTML("afterbegin", `<div class="fireworks" aria-hidden="true">${html}</div>`);
}

function addSwallows(article) {
  if (slow) return;
  const items = [12, 34, 58, 78, 90].map((x, idx) =>
    `<div class="swallow-float" style="--x:${x}%;--d:${idx * -2.2}s">${swallowSvg()}</div>`
  ).join("");
  article.insertAdjacentHTML("afterbegin", `<div class="swallow-scene" aria-hidden="true">${items}</div>`);
}

function decorateTree(article) {
  const lights = article.querySelector(".lights");
  if (!lights) return;
  let html = "";
  for (let j = 0; j < 260; j++) {
    const v = j / 260;
    const x = 350 + 320 * v * Math.sin(v * 52);
    const y = 56 + 505 * v + v * 20 * Math.cos(v * 52);
    html += `<i style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;animation-delay:${(1.5 + v).toFixed(2)}s"></i>`;
  }
  lights.innerHTML = html;
}


function polishScene(art,index){
 const icons={2:['headset','tree-palm','search','phone-call','heart'],3:['bike','cat','gift','cooking-pot','sparkles','mic-vocal'],9:['gift','heart','sparkles','tree-palm','cloud','sprout','cat','star']};
 if(icons[index]){const selector=index===2?'.event-card':index===3?'.news-clip':'.polaroid';art.querySelectorAll(selector).forEach((e,i)=>{const icon=document.createElement('span');icon.className='editorial-icon';icon.innerHTML=ico(icons[index][i]);e.prepend(icon);});}
 if(index===7){const grid=art.querySelector('.dict-grid');grid.insertAdjacentHTML('beforeend','<div class="dict-card in"><div class="dict-term">«Секретарь банан слушает вас»</div><p>Неожиданный автоответчик.</p></div><div class="dict-card in"><div class="dict-term">«Спасибо вам, Леди»</div><p>Необычное прощание.</p></div>');}
 if(index===3){art.querySelectorAll('details').forEach(d=>{const summary=d.querySelector('summary');summary.addEventListener('click',e=>{e.preventDefault();const dialog=document.createElement('dialog');dialog.className='news-dialog';dialog.innerHTML='<button class="close-news" aria-label="Закрыть">×</button><h2>'+d.parentElement.querySelector('h3').textContent+'</h2>'+d.querySelector('.clip-more').innerHTML;art.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>dialog.remove());dialog.showModal();});});}
 if(index===10){const cards=art.querySelectorAll('.kind-card');cards[2].insertAdjacentHTML('beforeend','<p>'+'<b>Ещё один кошелёк.</b> '+cards[3].textContent.trim().replace('Ещё один кошелёк','')+'</p>');cards[3].remove();[cards[0],cards[1],cards[2]].forEach(e=>e.classList.add('kind-feature'));}
 if(index===13){const fan=art.querySelector('.nb-fan');fan.querySelectorAll('.nb-sheet').forEach((e,i)=>{e.style.setProperty('--d',i*.13+'s');e.addEventListener('click',()=>{const d=document.createElement('dialog');d.className='edition-dialog';const img=e.querySelector('img').cloneNode();d.append(img);const pages=[[0],[1,2,3],[4,5],[6,7],[8,9]][i];let page=0;if(pages.length>1){const flip=document.createElement('button');flip.className='flipPaper';flip.textContent='Лист 1 из '+pages.length+' →';flip.onclick=()=>{page=(page+1)%pages.length;img.src=PHOTOS[pages[page]];flip.textContent='Лист '+(page+1)+' из '+pages.length+' →'};d.append(flip)}const b=document.createElement('button');b.textContent='Закрыть';b.onclick=()=>d.close();d.append(b);art.append(d);d.addEventListener('close',()=>d.remove());d.showModal();});});}
}

let gameFrame;
function sendGameAudio(){if(gameFrame)gameFrame.contentWindow.postMessage({type:'courier-audio',volume,muted:!soundOn},'*');}
function returnFromGame(index){
 if(current!==14)return;
 gameFrame.contentWindow.postMessage('courier-suspend','*');
 if(document.fullscreenElement===gameFrame)document.exitFullscreen().catch(()=>{});
 consumeWheelGesture();go(index===13?13:15);
}
window.addEventListener('message',e=>{
 if(!gameFrame || e.source!==gameFrame.contentWindow || !(e.origin===location.origin || (location.protocol==='file:' && e.origin==='null')))return;
 const d=e.data;
 if(d==='courier-ready'){sendGameAudio();gameFrame.contentWindow.postMessage(current===14?'courier-resume':'courier-suspend','*');return;}
 if(current!==14)return;
 if(d==='courier-back')returnFromGame(13);
 else if(d==='courier-return')returnFromGame(15);
 else if(d && d.type==='courier-audio' && Number.isFinite(d.volume) && typeof d.muted==='boolean'){
 volume=Math.max(0,Math.min(1,d.volume)); soundOn=!d.muted;
 volRange.value=String(Math.round(volume*100)); music.volume=volume;
 music.muted=!soundOn; btnSound.textContent=soundOn?'Звук включён':'Без звука';
 effects.forEach(a=>{a.volume=volume*.38;if(!soundOn)a.pause();});
 if(!soundOn)bell.pause();else startMusic();
 }
});
function go(index) {
  if (index < 0 || index >= SCENES.length || index === current) return;
  if(current===14 && gameFrame){gameFrame.contentWindow.postMessage('courier-suspend','*');try{gameFrame.contentWindow?.CourierSea?.suspend();}catch(_){}gameFrame.style.display="none";}
  const dir = index > current ? 1 : -1;
  document.querySelectorAll("article.leave").forEach(a=>a.remove());const old = $("article:not(.leave)");
  const id = ++token;

  if (old) {
    old.style.setProperty("--dir", String(dir));
    old.classList.add("leave");
    setTimeout(() => old.remove(), 480);
  }

  current = index; resetPage(index);resetSlideHint();
  lockUntil = performance.now() + 420;

  const meta = SCENE_META[index];
  meta.theme.split(" ").forEach((hex, idx) => {
    document.body.style.setProperty("--" + "abc"[idx], "#" + hex);
  });
  if (actPill) actPill.hidden = true;

  const art = document.createElement("article");
  art.style.setProperty("--dir", String(dir));
  art.className = "scene-" + index;
  art.innerHTML = SCENES[index]();
  root.append(art);
  if(index===14){
    effects.forEach(a=>a.pause()); bell.pause();
    if(!gameFrame){gameFrame=document.createElement('iframe');gameFrame.src='game.html?embedded=1&v=20261226-4';gameFrame.title='Курьер по дну';gameFrame.allow='fullscreen; autoplay';gameFrame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:2147483000;background:#082b40';gameFrame.addEventListener("load",sendGameAudio);document.body.append(gameFrame);}
    gameFrame.style.display='block';sendGameAudio();gameFrame.contentWindow.postMessage('courier-resume','*');try{gameFrame.contentWindow?.CourierSea?.resumeLoop();}catch(_){}
  }
  polishScene(art,index);if(index===6)setupComic(art);

  art.querySelectorAll("[data-go]").forEach((btn) => {
    btn.addEventListener("click", () => go(Number(btn.dataset.go)));
  });

  art.querySelectorAll(".in").forEach((el, j) => {
    const delay = slow ? 0 : 120 + j * 85;
    el.style.setProperty("--delay", delay + "ms");
    el.style.setProperty("--dx", (j % 2 ? 32 : -32) + "px");
  });

  if (index === 0 || index === SCENES.length - 1) addFireworks(art);
  if (index === 1) yearShow(art, id);
  if(index!==0 || navigator.userActivation?.hasBeenActive) startMusic();
  if (index === 4) playEffect(2);
  if (index === 6 && !slow) {
    setTimeout(() => token === id && playBell(), 600);
  }
  if (index === 10 || index === 11) addSwallows(art);
  if (index === 15) {
    const againBtn = art.querySelector("#again");
    if (againBtn) againBtn.addEventListener("click", spin);
    spin();
  }
  if (index === 16) {
    const tree=art.querySelector('.fir')
    tree.onclick=()=>{if(!matchMedia('(max-width:900px),(max-aspect-ratio:4/5)').matches)return;const dialog=document.createElement('dialog');dialog.className='firZoom';dialog.innerHTML='<button>Закрыть</button>';dialog.append(tree.cloneNode(true));art.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();dialog.onclose=()=>dialog.remove();dialog.showModal();dialog.scrollLeft=(dialog.scrollWidth-dialog.clientWidth)/2}


    setTimeout(() => token === id && playEffect(3), 1800);
  }

  btnUp.hidden = index === 0;
  btnDown.hidden = index === SCENES.length - 1;
}

btnFull.addEventListener("click", () => {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  } else {
    document.documentElement.requestFullscreen().catch(() => {});
  }
});

btnSound.addEventListener("click", () => {
  soundOn = !soundOn;
  music.muted = !soundOn; sendGameAudio();
  btnSound.textContent = soundOn ? "Звук включён" : "Без звука";
  if (soundOn) {
    startMusic();
  } else {
    music.pause();
    effects.forEach((a) => a.pause());
    bell.pause();
  }
});

volRange.addEventListener("input", (e) => {
  volume = Number(e.target.value) / 100;
  music.volume = volume;
  sendGameAudio();
  effects.forEach((a) => { a.volume = volume * 0.38; });
});

btnUp.addEventListener("click", () => go(current - 1));
btnDown.addEventListener("click", () => go(current + 1));

window.addEventListener("pointerdown", startMusic);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    music.pause();
    effects.forEach((a) => a.pause());
    bell.pause();
  } else {
    startMusic();
  }
});

window.addEventListener("keydown", (e) => {
  startMusic();
  if (current===14 || $("dialog[open]") || e.repeat || e.target.closest?.("input, button, summary")) return;
  if (["ArrowDown", "ArrowRight", "PageDown"].includes(e.key)) go(current + 1);
  if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) go(current - 1);
  if (e.key === "Home") go(0);
  if (e.key === "End") go(SCENES.length - 1);
});

// One wheel gesture = at most one slide, including transitions from the iframe.
let wheelSum = 0,lastWheel = -Infinity,wheelConsumed=false;
function consumeWheelGesture(){lastWheel=performance.now();wheelConsumed=true;wheelSum=0;}
window.addEventListener("wheel", (e) => {
  resetSlideHint();
  if (current===14 || $("dialog[open]") || e.ctrlKey || e.metaKey || e.target.closest?.("input") || Math.abs(e.deltaX)>Math.abs(e.deltaY) || !e.deltaY) return;
  const now=performance.now();
  if(now-lastWheel>280){wheelConsumed=false;wheelSum=0;}
  lastWheel=now;
  if(wheelConsumed||now<lockUntil)return;
  const art=$("article:not(.leave)");
  if(art&&getComputedStyle(art).overflowY==="auto"&&art.scrollHeight>art.clientHeight+6){
    if((e.deltaY>0&&art.scrollTop+art.clientHeight<art.scrollHeight-4)||(e.deltaY<0&&art.scrollTop>4))return;
  }
  const delta=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?innerHeight:1);
  if(wheelSum*delta<0)wheelSum=0;
  wheelSum+=delta;
  if(Math.abs(wheelSum)>=44){const next=current+Math.sign(wheelSum);consumeWheelGesture();go(next);}
},{passive:true});

let scrollStart=0;
let touchY = 0, touchX=0, touchSlide=-1;
root.addEventListener("touchstart", (e) => {
  scrollStart=$("article:not(.leave)")?.scrollTop||0;
  touchSlide=e.touches.length===1&&!e.target.closest?.("input,button,dialog")?current:-1;touchY=e.touches[0].clientY;touchX=e.touches[0].clientX;
}, { passive: true });

root.addEventListener("touchend", (e) => {
  if ($("dialog[open]")||touchSlide!==current||current===14) return; const dy = touchY - e.changedTouches[0].clientY;if(Math.abs(dy)<Math.abs(touchX-e.changedTouches[0].clientX)*1.3)return;touchSlide=-1;
  if (Math.abs(dy) < 50 || performance.now() < lockUntil) return;
  const art = $("article:not(.leave)");
  if (art && getComputedStyle(art).overflowY === "auto" && art.scrollHeight > art.clientHeight + 6) {
    const atEdge = dy > 0
      ? art.scrollTop + art.clientHeight >= art.scrollHeight - 6
      : art.scrollTop <= 4;
    if (!atEdge || Math.abs(art.scrollTop-scrollStart)>6) return;
  }
  startMusic();
  go(current + Math.sign(dy));
}, { passive: true });

const canvas = $("#snow-canvas");
const g = canvas.getContext("2d");
const stars = Array.from({ length: 140 }, () => [
  Math.random(),
  Math.random(),
  Math.random() * 1.8 + 0.5
]);

function resize() {
  root.style.setProperty("--z", String(Math.min(innerWidth / 1440, innerHeight / 810)));
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}

function drawSnow(t) {
  g.clearRect(0, 0, canvas.width, canvas.height);
  for (const [x, y, r] of stars) {
    g.fillStyle = `rgba(255,255,255,${(0.32 + 0.22 * Math.sin(t * 0.001 + x * 64)).toFixed(2)})`;
    g.beginPath();
    g.arc(x * canvas.width, (y * canvas.height + t * r * 0.008) % canvas.height, r, 0, Math.PI * 2);
    g.fill();
  }
  if (!slow) requestAnimationFrame(drawSnow);
}

window.addEventListener("resize", resize);
const notes={
2:['Михаил: «Здравствуйте, меня зовут Михаил, чем могу помочь?» — «Михаил, да ничем!» *кладёт трубку*','Дарья сама позвонила на нашу линию и вместо «Здравствуйте» выдала: «Горячая линия ВВ, чем могу помочь?» Посмеялись обе.'],
3:['Вместо мороженого привезли мороженую камбалу. По температуре всё сошлось.','Курьер перепутал заказы. «Поддержка сказала: с этим мы сами разберёмся». Чат уже представил, как поддержка надевает куртки и выезжает.'],

6:['У Оксаны покупатель обрадовался, что вес шашлыка увеличился: «Предугадали мое желание, очень рад, обнимаю вас».','Покупатель: «Михаил, да ничем!» Так закончился разговор, который начался с «Чем могу помочь?»'],
7:['Андрей: «Вместо капуста молодая Узбекистан, я сказал колбаса молодая Узбекистан». Овощной отдел просит вернуть товар на место.','А одному из нас вместо «Всего доброго» сказали «Обнимаю». Эту оговорку оставляем.'],
8:['Другой оператор получил продолжение литературной викторины. Теперь требовалось выяснить, сколько стоят томики Пришвина.'],
10:['В чате искали промокод. Нашли инструкцию, пролистали новости… «У меня этого по прежнему нет, а покупатель нашла)»'],
11:['«Спасибо оператору Сергею. Не успела поставить 10!! Молодец!»','«Спасибо большое Елене за помощь! Оставляю благодарность, может быть руководство выпишет премию».'],
12:['«Дашуля, спасибо за твой труд!» В чате особенно ценили, что Даша не оставляла вопросы без ответа и помогала разобраться до конца.','Кириллу за два месяца лидерства: «Кирчик, спасибо тебе за эти два месяца! с тобой было очень спокойно, весело и задорно!»','А вот что написали лидеры самой смене: «Для меня большая честь быть частью нашей команды…»']
}
const autoBtn=$('#auto'),extra=$('#extra')
let playing=!slow,elapsed=0,limit=0,prevTime=performance.now(),lastNote=-1,touched=false
function note(){const lines=notes[current]||[],j=Math.floor(elapsed/10500)%Math.max(1,lines.length);if(j===lastNote)return;lastNote=j;extra.textContent=lines[j]||'';if(!slow)extra.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420})}
let hintTimer;
function resetSlideHint(){
  clearTimeout(hintTimer);btnDown.classList.remove('slide-attention');
  if(current<0||current===14||current===SCENES.length-1||document.hidden)return;
  hintTimer=setTimeout(()=>{if(current!==14&&current!==SCENES.length-1&&!document.hidden&&!$('dialog[open]'))btnDown.classList.add('slide-attention');else resetSlideHint();},20000);
}
['pointerdown','keydown','touchstart','touchmove'].forEach(type=>window.addEventListener(type,resetSlideHint,{capture:true,passive:true}));
document.addEventListener('visibilitychange',resetSlideHint);
function resetPage(index){
 elapsed=0;lastNote=-1;touched=false;limit=[12,24,55,55,54,54,62,40,42,50,56,48,34,39,0,18,60][index]*1000
 $('#pos').textContent=(index+1)+' / '+SCENES.length;note();showMode()
}
function showMode(){autoBtn.textContent=current===16?'Сначала':playing?'Ⅱ Пауза':'▶ Авто'}
autoBtn.onclick=()=>{if(current===16){go(0);return}playing=!playing;showMode()}
root.addEventListener('click',e=>{if(e.target.closest('#again'))elapsed=0;if(e.target.closest('.ys-skip')){elapsed=0;limit=$('.ys-summary').hidden?24000:3150}})
root.addEventListener('touchmove',()=>touched=true,{passive:true})
root.addEventListener('wheel',()=>touched=true,{passive:true})
let comicPage=0,comicOriginal='',comicManual=false
const exchanges=[
['phone-call','Просто рассказать','— Я уже вам звонила, мне уже вернули деньги…','— Но ещё раз хочется рассказать вам ситуацию!'],
['heart','Плюс к заказу','— Вы мне звонили?','Оксана: «Увеличен вес шашлыка».','— Ой, спасиииибо, предугадали моё желание!'],
['gift','Минута на осмысление','Покупательница просит купон.','— Вам же вчера уже начислили купон.','— Подождите, мне надо осознать…'],
['mic-vocal','Два звонка Адели','В первом разговоре спросили, сколько Аделя работает. Услышали «год» и положили трубку.','Второй звонок — просьба найти телефон Вологодской епархии.'],
['cooking-pot','Пирог закончился','— Можете сделать второй заказ, какой-нибудь другой выбрать.','— Да нет, спасибо, значит Боженька так решил, что не нужно сегодня пироги кушать!'],
['headset','Горячая и холодная','Анна передаёт последнее слово курьеру.','«Всё, давайте, горячая линия, холодная линия вас поняла, обнял».']]
function setupComic(art){comicPage=0;comicManual=false;comicOriginal=art.querySelector('.comic-grid').innerHTML
const b=document.createElement('button');b.className='moreComic';b.textContent='Ещё 6 звонков →';art.querySelector('h1').append(b);b.onclick=()=>{comicManual=true;elapsed=0;flipComic(1-comicPage)}}
function flipComic(page){const art=$('article:not(.leave)');comicPage=page;art.querySelector('.moreComic').textContent=page?'← Первые звонки':'Ещё 6 звонков →'
art.querySelector('.comic-grid').innerHTML=page?exchanges.map(([icon,h,...lines])=>'<div class="comic-panel"><div class="comic-head"><span class="comic-avatar">'+ico(icon)+'</span>'+h+'</div>'+lines.map((t,i)=>'<div class="speech '+(i==1?'op':'')+'" style="--d:'+(.1+i*.42)+'s">'+t+'</div>').join('')+'</div>').join(''):comicOriginal
art.scrollTop=0;touched=false}
function comicTurn(){if(!comicManual&&!comicPage&&elapsed>limit/2)flipComic(1)}

function run(now){
 const dt=Math.max(0,Math.min(120,now-prevTime));prevTime=now
 if(playing&&current!==16&&current!==14&&!document.hidden&&!$('dialog[open]')){
 elapsed+=dt;note();if(current===6)comicTurn();const art=$('article:not(.leave)')
 art?.refresh?.();if(art&&!touched&&getComputedStyle(art).overflowY==='auto'){const f=current===6&&!comicManual?((elapsed%(limit/2))/(limit/2)-.12)/.76:current===1?($('article:not(.leave) .ys-summary')?.hidden?0:elapsed/3150):(elapsed/limit-.14)/.7;art.scrollTop=Math.max(0,art.scrollHeight-art.clientHeight)*Math.min(1,Math.max(0,f))}
 if(elapsed>=limit)go(current+1)
 }
 requestAnimationFrame(run)
}
requestAnimationFrame(run)


resize();
go(location.hash==='#game-back'?13:location.hash==='#game-return'?15:0);
drawSnow(0);
