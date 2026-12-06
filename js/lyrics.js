/* Intempo lyric engine: brief → pop structure, coaching, co-write. */
const IntempoLyrics = (() => {
  const MOODS = [
    { id: "bright", label: "밝음", en: "Bright" },
    { id: "melancholy", label: "구슬픔", en: "Melancholy" },
    { id: "dreamy", label: "몽환", en: "Dreamy" },
    { id: "energetic", label: "에너지", en: "Energetic" },
    { id: "nostalgic", label: "그리움", en: "Nostalgic" },
    { id: "chill", label: "느긋함", en: "Chill" },
  ];
  const LEVELS = [
    { id: "beginner", label: "입문", en: "Simple" },
    { id: "intermediate", label: "중급", en: "Medium" },
    { id: "advanced", label: "고급", en: "Poetic" },
  ];
  const GENRES = [
    { id: "pop", label: "팝", en: "Pop" },
    { id: "jazz", label: "재즈", en: "Jazz" },
    { id: "rnb", label: "알앤비", en: "R&B" },
    { id: "ballad", label: "발라드", en: "Ballad" },
    { id: "dance", label: "댄스 팝", en: "Dance Pop" },
  ];
  const GENDERS = [
    { id: "female", label: "여성" },
    { id: "neutral", label: "중성" },
    { id: "male", label: "남성" },
  ];
  const TEXTURES = [
    { id: "airy", label: "에어리" },
    { id: "warm", label: "따뜻함" },
    { id: "bright", label: "선명함" },
    { id: "raspy", label: "거침" },
  ];
  const TONES = [
    { id: "soft", label: "부드럽게" },
    { id: "neutral", label: "담백하게" },
    { id: "powerful", label: "힘 있게" },
  ];
  const SECTIONS = [
    ["verse1", "1절", "Verse"],
    ["pre", "프리코러스", "Pre-Chorus"],
    ["chorus", "코러스", "Chorus"],
    ["verse2", "2절", "Verse 2"],
    ["bridge", "브리지", "Bridge"],
    ["outro", "아웃트로", "Outro"],
  ];

  const TOKEN_RULES = [
    ["rain", /(비|장마|빗속|\brain\b)/i],
    ["window", /(창문|창가|유리창|\bwindow\b)/i],
    ["night", /(한밤|밤하늘|밤새|밤|\b(night|midnight|tonight)\b)/i],
    ["light", /(불빛|네온|\b(neon|light)\b|불을|불이|불은|불에)/i],
    ["ocean", /(바다|파도|\b(ocean|sea)\b)/i],
    ["summer", /(여름|\bsummer\b)/i],
    ["city", /(도시|서울|\bcity\b)/i],
    ["stars", /(별빛|별|\bstars?\b)/i],
    ["drive", /(드라이브|고속도로|\b(drive|highway)\b)/i],
    ["goodbye", /(이별|헤어지|작별|\bgoodbye\b)/i],
    ["missing", /(그리움|보고\s*싶|\bmissing\b)/i],
    ["love", /(사랑|\blove\b)/i],
    ["dream", /(꿈|\bdream\b)/i],
    ["courage", /(용기|\b(brave|courage)\b)/i],
    ["friend", /(친구|\bfriend\b)/i],
    ["dawn", /(새벽|\bdawn\b)/i],
    ["winter", /(겨울|\bwinter\b)/i],
    ["spring", /(봄날|봄|\bspring\b)/i],
    ["dance", /(춤|\bdance\b)/i],
    ["alone", /(외로|혼자|\balone\b)/i],
    ["hope", /(희망|\bhope\b)/i],
    ["freedom", /(자유|\bfreedom\b)/i],
    ["regret", /(후회|\bregret\b)/i],
    ["youth", /(청춘|\byouth\b)/i],
  ];
  const TOKEN_KO = {
    rain: "비", window: "창문", night: "밤", light: "불빛", ocean: "바다",
    summer: "여름", city: "도시", stars: "별", drive: "드라이브", goodbye: "이별",
    missing: "그리움", love: "사랑", dream: "꿈", courage: "용기", friend: "친구",
    dawn: "새벽", winter: "겨울", spring: "봄", dance: "춤", alone: "혼자",
    hope: "희망", freedom: "자유", regret: "후회", youth: "청춘",
  };
  const TOKEN_EN = {
    rain: "the rain", window: "the window", night: "the night", light: "the light",
    ocean: "the ocean", summer: "summer", city: "the city", stars: "the stars",
    drive: "the drive", goodbye: "goodbye", missing: "missing you", love: "love",
    dream: "the dream", courage: "courage", friend: "a friend", dawn: "the dawn",
    winter: "winter", spring: "spring", dance: "the dance", alone: "being alone",
    hope: "hope", freedom: "freedom", regret: "regret", youth: "our youth",
  };

  const SCENES = [
    { has: ["rain", "window"], lines: ["Rain on the window, I trace it slow", "Every little river knows where to go"] },
    { has: ["rain", "night"], lines: ["The night keeps raining on this quiet street", "I count the puddles instead of sleep"] },
    { has: ["rain"], lines: ["Rain on the sidewalk, silver and thin", "I let it finish the line I'm in"] },
    { has: ["ocean", "summer"], lines: ["Summer in the water, salt on my skin", "The tide comes back and I breathe again"] },
    { has: ["ocean"], lines: ["Salt on my shoulder, the tide pulls in", "I let the water answer again"] },
    { has: ["summer"], lines: ["Summer on the dashboard, the windows down", "We knew the chorus before we knew the town"] },
    { has: ["city", "night"], lines: ["Midnight in the city, the signs stay bright", "I walk in tempo with the traffic light"] },
    { has: ["stars"], lines: ["Stars on the ceiling when the lamps go low", "I wish on the quiet, then I let it go"] },
    { has: ["drive"], lines: ["One more mile with the radio low", "The lane is a melody I already know"] },
    { has: ["goodbye"], lines: ["I practice the goodbye until it sits right", "Some endings still glow like a window light"] },
    { has: ["missing"], lines: ["I miss you in the ordinary parts of the day", "The kettle, the hallway, the words I don't say"] },
    { has: ["dawn"], lines: ["Dawn on the rooftop, the city turns gold", "We stayed for the last note, we stayed for the cold"] },
    { has: ["friend"], lines: ["You showed up laughing at the second verse", "A good friend lands like a catchy chorus"] },
    { has: ["courage"], lines: ["I was scared of the silence, so I learned the song", "Courage sounds better when you sing along"] },
    { has: ["alone"], lines: ["The room is quiet, but the hook is near", "I can be alone and still be here"] },
    { has: ["dream"], lines: ["I left the dream open, the lamp still low", "Come back through the chorus, you already know"] },
    { has: ["winter"], lines: ["Winter on the window, a thin white line", "I breathe it in and I take my time"] },
    { has: ["spring"], lines: ["Spring in the doorway, the evening is new", "The street smells like rain and like you"] },
    { has: ["dance"], lines: ["The floor gets honest when the chorus begins", "We don't need the steps, we just follow the grin"] },
    { has: ["freedom"], lines: ["I open the window wider than the doubt", "Freedom is a melody I can sing out"] },
    { has: ["hope"], lines: ["A little hope is enough for tonight", "I set it by the speaker, next to the light"] },
    { has: ["youth"], lines: ["We were younger than the song we chose", "The bridge still knows what the heart already knows"] },
  ];

  const FAMILIES = [
    ["night", "light", "tight", "right", "sight", "bright", "flight", "tonight"],
    ["me", "be", "see", "we", "free", "agree", "breathe"],
    ["go", "slow", "know", "show", "glow", "low", "ago", "knows"],
    ["day", "stay", "way", "say", "play", "away"],
    ["rain", "again", "refrain", "pain"],
    ["you", "true", "blue", "knew", "view", "do", "two"],
    ["song", "along", "long", "strong"],
    ["door", "more", "for", "floor", "before"],
    ["street", "sleep", "keep", "beat"],
    ["time", "mine", "line", "rhyme", "climb"],
    ["down", "town", "around", "crowd", "ground", "sound"],
    ["tune", "moon", "room", "june", "afternoon"],
    ["start", "heart", "dark", "spark", "apart"],
    ["home", "alone", "known"],
    ["wait", "late", "straight"],
    ["end", "pretend", "friend"],
    ["wide", "inside", "side", "hide"],
    ["green", "seen"],
    ["hand", "understand"],
    ["mind", "kind", "find"],
    ["space", "chase", "place"],
    ["show", "go", "know"],
  ];

  const GRAMMAR = [
    { re: /\bi\s+very\s+like\b/i, msg: "‘I very like’는 어색합니다. ‘I really like’가 자연스럽습니다." },
    { re: /\bmore\s+better\b/i, msg: "‘more better’는 비교를 두 번 합니다. ‘better’만 쓰면 됩니다." },
    { re: /\bmore\s+easier\b/i, msg: "‘more easier’ 대신 ‘easier’가 맞습니다." },
    { re: /\b(he|she|it)\s+(go|come|want|like|need|love|make|take|see|know|feel|try|say|keep|stay|shut|turn|fall|have|do|leave|run|sing|get|give|think)\b/i, msg: "he/she/it 현재형에는 동사 뒤에 -s가 붙습니다. 예: she stays." },
    { re: /\b(he|she|it)\s+(don['’]?t|dont|doesnt)\b/i, msg: "he/she/it 뒤에는 don't가 아니라 doesn't가 옵니다." },
    { re: /\b(don['’]?t|doesn['’]t|dont|doesnt)\s+(likes|loves|goes|comes|wants|needs|knows|sees|makes|takes|feels|says|keeps|stays|shuts|tries|has|does|leaves|runs|sings)\b/i, msg: "don't / doesn't 뒤에는 동사원형이 옵니다. 예: doesn't like." },
    { re: /\b(i|you|we|they)\s+(am|are)\s+(go|come|want|like|need|love|make|take|see|know|feel|try|say|keep|stay|shut|have|do|leave|run|sing)\b/i, msg: "I am go처럼 am/are 뒤에 동사원형을 붙이지 않습니다. I go로 씁니다." },
    { re: /\b(he|she|it)\s+is\s+(go|come|want|like|need|love|make|take|see|know|feel|try|say|keep|stay|shut|have|do|leave|run|sing)\b/i, msg: "he is go가 아니라 he goes처럼 씁니다." },
    { re: /\b(he|she|it|i|you|we|they)\s+not\s+[a-z]/i, msg: "not만으로 부정하지 않습니다. don't 또는 doesn't를 씁니다." },
    { re: /\b(he|she|it|i|you|we|they)\s+no\s+[a-z]/i, msg: "no로 동사를 부정하지 않습니다. don't 또는 doesn't를 씁니다." },
    { re: /^me\s+(like|love|want|need|know|see|go|have|feel)\b/i, msg: "문장 맨 앞의 me는 주어가 아닙니다. I로 씁니다." },
    { re: /\b(everything|everyone|someone|somebody|everybody|nothing|nobody|anyone|anybody)\s+(go|come|want|like|need|love|make|take|see|know|feel|try|say|keep|stay|shut|turn|fall)\b/i, msg: "everything, everyone, someone은 단수라서 동사에 -s를 붙입니다." },
    { re: /\ba\s+[aeiou]/i, msg: "모음으로 시작하는 말 앞에는 a가 아니라 an을 씁니다." },
    { re: /\ban\s+[^aeiou\s]/i, msg: "자음으로 시작하는 말 앞에는 an이 아니라 a를 씁니다." },
    { re: /\bdiscuss\s+about\b/i, msg: "discuss 뒤에는 about을 붙이지 않습니다." },
    { re: /\breturn\s+back\b/i, msg: "return과 back을 같이 쓰지 않습니다." },
    { re: /\bi\s+am\s+agree\b/i, msg: "‘I am agree’ 대신 ‘I agree’입니다." },
    { re: /\bpeople\s+is\b/i, msg: "people은 복수로 보아 are를 씁니다." },
    { re: /\b(they|we|you)\s+was\b/i, msg: "they/we/you 뒤에는 was가 아니라 were가 옵니다." },
    { re: /\b(i|you|we|they)\s+has\b/i, msg: "I/you/we/they 뒤에는 has가 아니라 have를 씁니다." },
    { re: /\b(?!don['’]t\b)d[eo]{2,}n['’]?t\b/i, msg: "don't 철자가 어긋나 있습니다. don't로 고칩니다." },
    { re: /(?<!\b(?:he|she|it)\s+)\bdont\b/, msg: "dont는 don't처럼 아포스트로피를 붙입니다." },
    { re: /\bcant\b/, msg: "cant는 can't가 맞습니다." },
    { re: /\bwont\b/, msg: "wont는 won't가 맞습니다." },
    { re: /(?<!\b(?:he|she|it)\s+)\bdoesnt\b/, msg: "doesnt는 doesn't가 맞습니다." },
    { re: /\bisnt\b/, msg: "isnt는 isn't가 맞습니다." },
    { re: /\bits\s+(a|the|so|not|time|okay|ok|just)\b/i, msg: "‘그것’이라는 뜻의 줄임은 its가 아니라 it's입니다." },
    { re: /\bwant\s+(go|see|be|know|feel|make|take|come|sing|stay|leave|run)\b/i, msg: "want 뒤에는 to부정사가 옵니다. 예: want to stay." },
    { re: /\blet's\s+to\b/i, msg: "let's 뒤에는 동사원형이 옵니다. to는 빼세요." },
    { re: /\bto\s+going\b/i, msg: "to 뒤에는 going이 아니라 go가 옵니다." },
    { re: /\bmore\s+prettier\b/i, msg: "‘more prettier’ 대신 ‘prettier’입니다." },
    { re: /\bexplain\s+me\b/i, msg: "‘explain me’ 대신 ‘explain to me’ 또는 ‘tell me’가 자연스럽습니다." },
  ];

  const BANKS = {
    bright: {
      simple: {
        verse1: [
          ["The window is down and the afternoon is loud", "We let the chorus carry us out of the crowd", "You laugh at the hook like you wrote it first", "I sing about {k} in the second verse"],
          ["We catch the light before the daylight goes", "The radio already knows", "Every window open, the city in tune", "I sing about {k} all afternoon"],
        ],
        verse2: [
          ["The second verse is just a brighter street", "We pass the same shop and we share the beat", "I point at the sky like it proves me right", "I save a line for {k2} and sing tonight"],
        ],
        pre: [
          ["Count it in, count it in", "Here comes the part where we begin"],
          ["Don't turn it down", "Not when the hook comes around"],
        ],
        chorus: [
          ["Hold the light, we're wide awake tonight", "Clap for the spark, and then we own the show", "Every street is answering, every room is bright", "A song for {k} — come on, here we go"],
          ["We can shine, we can shine", "Keep your hand in mine", "If the evening asks us what we came here for", "We came to sing about {k}, then we ask for more"],
        ],
        bridge: [
          ["Stay for the last hook, stay for the night", "We can be brave in a room full of light", "If you forget the words, just stay in time", "I'll sing about {k}, you can answer mine"],
        ],
        outro: [
          ["Hold the light, we're wide awake tonight", "A song for {k}, and the street is bright"],
        ],
      },
      rich: {
        verse1: [
          ["Streetlights audition for a brighter part", "You laugh, and the avenue learns it by heart", "I keep the hook in my coat like a key", "A verse about {k} sets the night free"],
        ],
        chorus: [
          ["We are the spark the evening asked for", "Light in our pockets, an open door", "Gold on your jacket, the whole street awake", "We sing about {k} like a promise we make"],
        ],
        bridge: [
          ["If the volume fades, stay on the line", "I can find you at the edge of the night", "One more chorus, keep it simple and kind", "A bridge about {k}, and we still have time"],
        ],
      },
    },
    melancholy: {
      simple: {
        verse1: [
          ["Rain on the window, I trace it slow", "Every little river knows where to go", "I say the quiet part like a song I know", "I sing about {k} in the afterglow"],
          ["The evening starts without a plan", "I talk about {k} softer than I can", "The street is silver, the window is wide", "I stay a minute on your side"],
        ],
        verse2: [
          ["Neon in the puddle, a tired kind of blue", "I keep the sentence I never gave you", "The chorus arrives like a knock at the door", "A line about {k2}, then I don't ask for more"],
        ],
        pre: [
          ["Not yet, not now", "I can still see that window somehow"],
          ["Don't let it fade", "I still have something I should say"],
        ],
        chorus: [
          ["Leave the light on, leave the light", "I am still walking through the night", "Rain can cover every road I know", "This song is for {k}, and for the glow"],
          ["Stay a little, stay with me", "The rain can fall, just let it be", "I know the ending, I know the line", "I sing about {k} one more time"],
        ],
        bridge: [
          ["Maybe love is a road I still know", "A little lamp in a window's glow", "I don't need the whole of you tonight", "A song for {k}, and a little light"],
        ],
        outro: [
          ["Leave the light on, leave the light", "This song for {k} can find the night"],
        ],
      },
      rich: {
        chorus: [
          ["Some goodbyes leave a lamp inside the glass", "I visit when the evening starts to pass", "I don't rewrite us, I just sing it through", "The last warm line in here is about {k} and you"],
        ],
        verse1: [
          ["The city files the rain under your name", "I answer softer than the morning came", "A window holds the only honest view", "I wrote this verse for {k}, and for you"],
        ],
        bridge: [
          ["I will not make the ending cleaner than it was", "I only keep the light, and I keep the pause", "If you are somewhere past the last refrain", "This bridge is for {k} in the rain"],
        ],
      },
    },
    dreamy: {
      simple: {
        verse1: [
          ["Soft on the table, the lamp is low", "You don't have to get here, you just have to know", "I fold the evening into a tune", "I hide a line about {k} inside the moon"],
          ["Colors get quieter after nine", "The hallway learns your name beside mine", "I leave the door on a gentle crack", "A song for {k} can wander back"],
        ],
        verse2: [
          ["We float the bridge like a paper boat", "A little melody keeps it afloat", "Stars in the curtain, your laugh down the hall", "I sing about {k2}, soft through it all"],
        ],
        pre: [
          ["Come closer, but slow", "The dream already knows"],
          ["Leave it undone", "The prettiest part has just begun"],
        ],
        chorus: [
          ["Stay in the dream with me", "Where the hours bend and the lights agree", "Moon on the table, the room turns slow", "I sing about {k} wherever I go"],
          ["Meet me in the silver room", "We can borrow a piece of the moon", "No one is asking us to decide", "We can sing about {k} and drift with the tide"],
        ],
        bridge: [
          ["If the morning asks, we'll pretend", "The night was a room, not an end", "I leave a melody by the door", "A line for {k}, if you want more"],
        ],
        outro: [
          ["Moon on the table, the room turns slow", "A song about {k}, wherever we go"],
        ],
      },
      rich: {
        chorus: [
          ["Meet me where the hour forgets its name", "We'll wear the moonlight like a borrowed frame", "Nothing has to happen, nothing has to prove", "This chorus is for {k}, and the room approves"],
        ],
        verse1: [
          ["The ceiling practices being a quieter sea", "Your voice arrives, then it lets me be", "I set the lamp on a patient glow", "A verse about {k} in the afterglow"],
        ],
      },
    },
    energetic: {
      simple: {
        verse1: [
          ["We hit the street when the light goes green", "The loudest story you've ever seen", "I catch your hand on the count of two", "I shout a song for {k}, then I look at you"],
          ["The kick drum tells us to go again", "We take the corner, we take the lane", "I don't miss the cue, I don't miss you", "The hook is for {k}, and it's for you"],
        ],
        verse2: [
          ["Second verse, we don't slow down", "The chorus hits and it shakes the ground", "Everybody knows where the hook will be", "Sing about {k2}, sing it back to me"],
        ],
        pre: [
          ["Ready, ready", "Hands up, steady"],
          ["Four on the floor", "Here comes the part you came here for"],
        ],
        chorus: [
          ["We run the night, we run the night", "Left then right, we cut the light", "No more waiting on the count of four", "A shout for {k}, then we ask for more"],
          ["Turn it up, let it ring", "We came to move, we came to sing", "Feet on the floor, hands in the air", "This one is for {k}, and we're right there"],
        ],
        bridge: [
          ["Breathe for a minute, the drop can wait", "The best part arrives a little late", "Then the room remembers why it came", "We sing about {k} like a name"],
        ],
        outro: [
          ["We run the night, we run the night", "Take a song for {k}, keep it bright"],
        ],
      },
      rich: {
        chorus: [
          ["The avenue accelerates on the one", "We spend the green light, we don't save the sun", "Every window answers like a drum", "A chorus for {k}, and then some"],
        ],
        bridge: [
          ["Hold the silence like a loaded spring", "Let the bar line do the arguing", "When the snare comes back, we don't explain", "We just sing about {k} again"],
        ],
      },
    },
    nostalgic: {
      simple: {
        verse1: [
          ["Summer on the platform, tickets in hand", "We thought the chorus would understand", "You wore that jacket with the faded blue", "I still sing about {k} the way I kept you"],
          ["A cheap guitar and a railway line", "We thought the hook would freeze in time", "You laughed before the second verse", "This one is for {k}, and it still works"],
        ],
        verse2: [
          ["The photo fades the way that photos do", "It keeps the light and it softens you", "I hum the bridge on the walk back home", "A line about {k2} never leaves me alone"],
        ],
        pre: [
          ["Do you hear it too", "That line I saved for you"],
          ["Same old refrain", "It still knows your name"],
        ],
        chorus: [
          ["Take me back to the song we knew", "Windows down, the evening blue", "I still remember every view", "And songs about {k} sound like you"],
          ["Play it again, don't let it go", "I still know the words from years ago", "The second verse still sounds like June", "And {k} is in my favorite tune"],
        ],
        bridge: [
          ["We can't rewind, and I know", "Still the melody takes me home", "If I sing the soft part, maybe you stay", "A bridge for {k}, just for today"],
        ],
        outro: [
          ["Take me back to the song we knew", "I'll sing about {k} the way I sang to you"],
        ],
      },
      rich: {
        chorus: [
          ["The tape remembers better than we do", "It keeps the traffic and the laugh in you", "I press the bridge and the room goes blue", "Every song about {k} still sounds like you"],
        ],
        verse1: [
          ["June is a jacket on the back of a chair", "The chorus still lives in the evening air", "I know the crackle before the tune", "This verse is for {k}, and for June"],
        ],
      },
    },
    chill: {
      simple: {
        verse1: [
          ["The lamp is warm, the window's cracked", "We let the afternoon come back", "I stir the tea, you steal the tune", "We make a little room for {k} this afternoon"],
          ["Nothing is urgent after four", "We leave the chorus by the door", "Shoes in a pile, the evening kind", "I sing about {k} and clear my mind"],
        ],
        verse2: [
          ["Nobody asks us to be profound", "We let the melody sit down", "Shoes by the door, the evening is kind", "A quiet song for {k2} in the back of my mind"],
        ],
        pre: [
          ["Stay right here", "The best part is near"],
          ["Don't rush the bar", "The hook isn't far"],
        ],
        chorus: [
          ["Slow down, stay with me", "Let the evening breathe, let the evening be", "No need to fix it, no need to chase", "Leave a song for {k}, let it take up space"],
          ["Easy, easy, let it swing", "We don't owe the night a thing", "Talk if you want, or just stay near", "Songs about {k} sound better when they're clear"],
        ],
        bridge: [
          ["We can leave the ending open wide", "Let a little quiet sit inside", "There's no rush tonight, so don't be late", "A line for {k} can wait"],
        ],
        outro: [
          ["Slow down, stay with me", "A song for {k}, soft as the evening"],
        ],
      },
      rich: {
        chorus: [
          ["We keep the tempo where the talking fits", "No one performs, no one admits", "The evening has a pocket, and we're there", "This chorus is for {k}, easy to wear"],
        ],
        verse1: [
          ["Steam on the window writes a slower line", "You hum the harmony, I take my time", "The city can keep every sharper plan", "I wrote this one for {k}, and let it stand"],
        ],
      },
    },
  };

  const TITLES = {
    bright: ["Friday Light", "Open Sky", "Golden Hour"],
    melancholy: ["Window Light", "After Rain", "Quiet Chorus"],
    dreamy: ["Soft Satellite", "Moon on the Table", "Silver Room"],
    energetic: ["Run the Night", "Count of Four", "Full Volume"],
    nostalgic: ["Tape Runs Slow", "Windows Down", "That Summer"],
    chill: ["Slow Evening", "Stay a While", "Easy Tempo"],
  };
  const TAILS = {
    bright: ["in Gold", "on the Avenue", "Before Dark"],
    melancholy: ["after Rain", "at the Window", "in the Glow"],
    dreamy: ["in Silver", "after Nine", "in the Moon"],
    energetic: ["on the Beat", "after Dark", "at Full Volume"],
    nostalgic: ["in June", "on Tape", "Like Before"],
    chill: ["in the Pocket", "after Hours", "on a Slow Night"],
  };

  function hashString(s) {
    let h = 2166136261;
    const str = String(s);
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function labelOf(list, id) {
    const hit = list.find((item) => item.id === id);
    return hit ? hit.label : id;
  }
  function splitLines(text) {
    return String(text || "")
      .split(/\n/)
      .map((s) => s.trim())
      .filter((s) => s && !/^\[.*\]$/.test(s));
  }
  function lastWord(line) {
    const parts = String(line).toLowerCase().match(/[a-z']+/g);
    if (!parts) return "";
    return parts[parts.length - 1].replace(/'/g, "");
  }
  function rhymeKey(word) {
    const w = String(word || "").toLowerCase();
    for (const fam of FAMILIES) {
      if (fam.includes(w)) return fam[0];
    }
    return "";
  }
  function syllables(word) {
    const w = String(word || "").toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return 0;
    const known = {
      every: 2, evening: 2, quietly: 3, chorus: 2, melody: 3, radio: 3,
      window: 2, nothing: 2, something: 2, family: 3, favorite: 3, idea: 3,
      fire: 1, hour: 1, our: 1, real: 1, people: 2, little: 2, answer: 2,
      afternoon: 3, quietly2: 3,
    };
    if (known[w]) return known[w];
    if (w.length <= 3) return 1;
    let groups = w.replace(/e$/, "").match(/[aeiouy]+/g);
    if (w.endsWith("le") && w.length > 2 && !/[aeiouy]le$/.test(w)) {
      groups = (w.match(/[aeiouy]+/g) || []).concat(["le"]);
    }
    return Math.max(1, groups ? groups.length : 1);
  }
  function lineSyllables(line) {
    return String(line)
      .split(/\s+/)
      .filter(Boolean)
      .reduce((sum, word) => sum + syllables(word), 0);
  }
  function detectTokens(text) {
    const found = [];
    TOKEN_RULES.forEach(([id, re]) => {
      if (re.test(text) && !found.includes(id)) found.push(id);
    });
    return found;
  }
  function isCleanEnglish(raw) {
    return /^[a-zA-Z][a-zA-Z0-9\s'-]*$/.test(raw) && raw.length <= 32;
  }
  function keywordPhrase(song, index) {
    const list = (song.keywords || []).map((k) => String(k).trim()).filter(Boolean);
    const raw = list[index] || "";
    if (raw && isCleanEnglish(raw)) {
      const lower = raw.toLowerCase();
      if (!/^(a|an|the|my|your|our)\b/.test(lower) && lower.split(/\s+/).length === 1) return "the " + lower;
      return lower;
    }
    const tokens = detectTokens(raw + " " + (index === 0 ? song.theme || "" : ""));
    if (tokens.length) return TOKEN_EN[tokens[0]];
    if (index > 0) return keywordPhrase(song, 0);
    const mood = song.mood || "melancholy";
    return {
      bright: "the sunlight",
      melancholy: "your name",
      dreamy: "the moonlight",
      energetic: "the heartbeat",
      nostalgic: "that summer",
      chill: "the quiet",
    }[mood];
  }
  function fillLine(line, song) {
    return String(line)
      .replaceAll("{k2}", keywordPhrase(song, 1))
      .replaceAll("{k}", keywordPhrase(song, 0));
  }
  function matchScene(tokens) {
    return SCENES.find((scene) => scene.has.every((token) => tokens.includes(token))) || null;
  }
  function sectionPack(mood, level, name) {
    const bank = BANKS[mood] || BANKS.melancholy;
    if (level === "advanced" && bank.rich && bank.rich[name] && bank.rich[name].length) {
      return bank.rich[name];
    }
    return (bank.simple && bank.simple[name]) || [];
  }
  function titleCase(s) {
    return String(s).replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1));
  }
  function makeTitle(song) {
    const custom = String(song.title || "").trim();
    if (custom && custom !== "제목 없는 곡") return custom;
    const raw = ((song.keywords || [])[0] || "").trim();
    const variant = song.variant || 0;
    const mood = song.mood || "melancholy";
    if (raw && isCleanEnglish(raw)) {
      const tails = (TAILS[mood] || []).filter((tail) => !tail.toLowerCase().includes(raw.toLowerCase().split(/\s+/)[0]));
      const tail = (tails.length ? tails : TAILS[mood])[variant % (tails.length || TAILS[mood].length)];
      return titleCase(raw) + " " + tail;
    }
    const tokens = detectTokens([song.theme, song.message, raw].join(" "));
    if (tokens.length) {
      const phrase = titleCase(TOKEN_EN[tokens[0]]);
      const tails = TAILS[mood];
      return phrase + " " + tails[variant % tails.length];
    }
    const list = TITLES[mood];
    return list[variant % list.length];
  }
  function englishHook(message) {
    const s = String(message || "").trim();
    if (!/[a-z]/i.test(s) || /[가-힣]/.test(s)) return null;
    const words = s.replace(/[.?!]+$/g, "").split(/\s+/);
    if (words.length < 3 || words.length > 9) return null;
    return s.replace(/[.?!]+$/g, "");
  }
  function generate(song) {
    const mood = BANKS[song.mood] ? song.mood : "melancholy";
    const level = song.level || "beginner";
    const variant = song.variant || 0;
    const offset = level === "intermediate" ? 1 : 0;
    const tokens = detectTokens([song.theme, song.message, ...(song.keywords || [])].join(" "));
    const scene = matchScene(tokens);
    const sections = {};
    SECTIONS.forEach(([name]) => {
      const pack = sectionPack(mood, level, name);
      if (!pack.length) {
        sections[name] = "";
        return;
      }
      let lines = pack[(variant + offset) % pack.length].map((line) => fillLine(line, song));
      if (name === "verse1" && scene) {
        lines = [...scene.lines, ...lines.slice(2)].slice(0, 4);
      }
      if (name === "chorus") {
        const hook = englishHook(song.message);
        if (hook) lines[0] = hook;
      }
      sections[name] = lines.join("\n");
    });
    return { title: makeTitle(song), sections };
  }

  function withS(verb) {
    const v = String(verb || "").toLowerCase();
    if (v === "have") return "has";
    if (v === "go") return "goes";
    if (v === "do") return "does";
    if (v === "try" || (v.endsWith("y") && !/[aeiou]y$/i.test(v))) return v.slice(0, -1) + "ies";
    if (/(s|sh|ch|x|o)$/.test(v)) return v + "es";
    return v + "s";
  }
  function editDistance(a, b) {
    const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return dp[a.length][b.length];
  }
  function fixTypos(line) {
    const contractions = ["don't", "doesn't", "can't", "won't", "isn't", "aren't", "I'm", "it's", "let's", "that's", "what's", "there's", "you're", "we're", "they're", "didn't"];
    return String(line).replace(/\b[A-Za-z]+['’][A-Za-z]+\b/g, (token) => {
      const pretty = token.replace(/’/g, "'");
      const key = pretty.toLowerCase().replace(/'/g, "");
      const exact = contractions.find((item) => item.replace(/'/g, "").toLowerCase() === key);
      if (exact) return pretty.toLowerCase() === exact.toLowerCase() ? token : exact;
      if (key.length < 4) return token;
      let best = null;
      let bestLen = 99;
      contractions.forEach((item) => {
        const bare = item.replace(/'/g, "").toLowerCase();
        if (key[0] !== bare[0] || Math.abs(key.length - bare.length) > 1) return;
        if (editDistance(key, bare) === 1 && bare.length < bestLen) {
          best = item;
          bestLen = bare.length;
        }
      });
      return best || token;
    });
  }
  const FORM = new Map();
  const SPELL = new Set();
  const PRON = new Map(Object.entries({
    i: "1sg", you: "2", we: "1pl", they: "3pl", he: "3sg", she: "3sg", it: "3sg",
    everyone: "3sg", everybody: "3sg", everything: "3sg", someone: "3sg", somebody: "3sg",
    something: "3sg", anyone: "3sg", anybody: "3sg", anything: "3sg", noone: "3sg", nobody: "3sg",
    nothing: "3sg", people: "3pl", police: "3pl", children: "3pl", men: "3pl", women: "3pl",
  }));
  const DET = new Set("a an the my your his her our their this that these those some every each no".split(" "));
  const ADJ = new Set("little big old new bright dark long soft warm cold quiet loud lonely pretty beautiful same other red blue green white black open young tired high low small great real only lonely rainy sunny golden lonely".split(" "));
  const ADV = new Set("really still just already always never even also only not ever often now then so too very here there again away".split(" "));
  const BOUNDARY = new Set("and but or so because when while if then though although".split(" "));
  const MODAL = new Set("can could will would shall should may might must".split(" "));
  const ASK = new Set("who what where when why how which".split(" "));
  const PREP = new Set("of on in at for with from about into onto over under by".split(" "));
  const NEG = new Set(["don't", "doesn't", "didn't", "dont", "doesnt", "didnt"]);
  const HAVE = new Set(["have", "has", "had"]);
  const NOUNS = new Set("light lights rain night heart hearts window windows city street door room time day morning voice song girl boy world sky moon sun sea ocean car train home house phone hand hands eye eyes dream dreams name road chorus puddle lamp glow water air radio cup tea coffee station train door streetlight river moon star stars town house room minute hour year friend baby love song line word story place way home ground floor roof glass elevator minute sugar platform sunday neon hymn lantern".split(" "));
  let activeTense = null;
  let activeNotes = null;

  function addSurface(surface, base, kind, past, sForm) {
    const word = surface.toLowerCase();
    if (!FORM.has(word)) FORM.set(word, { base, kind, past, s: sForm });
    SPELL.add(word);
  }
  function regularForms(base) {
    let sForm;
    let past;
    if (/[^aeiou]y$/.test(base)) {
      const stem = base.slice(0, -1);
      sForm = stem + "ies";
      past = stem + "ied";
    } else if (/e$/.test(base)) {
      sForm = base + "s";
      past = base + "d";
    } else if (/(s|sh|ch|x|z|o)$/.test(base)) {
      sForm = base + "es";
      past = base + "ed";
    } else if (/^(stop|plan|drop|shop|grab|slip)$/.test(base)) {
      sForm = base + "s";
      past = base + base.slice(-1) + "ed";
    } else {
      sForm = base + "s";
      past = base + "ed";
    }
    return { sForm, past };
  }
  [
    ["go", "goes", "went", "gone"], ["come", "comes", "came", "come"], ["see", "sees", "saw", "seen"],
    ["know", "knows", "knew", "known"], ["make", "makes", "made", "made"], ["take", "takes", "took", "taken"],
    ["feel", "feels", "felt", "felt"], ["say", "says", "said", "said"], ["get", "gets", "got", "gotten"],
    ["give", "gives", "gave", "given"], ["think", "thinks", "thought", "thought"], ["leave", "leaves", "left", "left"],
    ["run", "runs", "ran", "run"], ["sing", "sings", "sang", "sung"], ["have", "has", "had", "had"],
    ["do", "does", "did", "done"], ["tell", "tells", "told", "told"], ["find", "finds", "found", "found"],
    ["hear", "hears", "heard", "heard"], ["hold", "holds", "held", "held"], ["meet", "meets", "met", "met"],
    ["stand", "stands", "stood", "stood"], ["understand", "understands", "understood", "understood"],
    ["write", "writes", "wrote", "written"], ["break", "breaks", "broke", "broken"], ["bring", "brings", "brought", "brought"],
    ["buy", "buys", "bought", "bought"], ["catch", "catches", "caught", "caught"], ["choose", "chooses", "chose", "chosen"],
    ["drink", "drinks", "drank", "drunk"], ["eat", "eats", "ate", "eaten"], ["forget", "forgets", "forgot", "forgotten"],
    ["grow", "grows", "grew", "grown"], ["hide", "hides", "hid", "hidden"], ["hit", "hits", "hit", "hit"],
    ["let", "lets", "let", "let"], ["lose", "loses", "lost", "lost"], ["mean", "means", "meant", "meant"],
    ["pay", "pays", "paid", "paid"], ["put", "puts", "put", "put"], ["read", "reads", "read", "read"],
    ["ride", "rides", "rode", "ridden"], ["rise", "rises", "rose", "risen"], ["send", "sends", "sent", "sent"],
    ["sit", "sits", "sat", "sat"], ["sleep", "sleeps", "slept", "slept"], ["speak", "speaks", "spoke", "spoken"],
    ["spend", "spends", "spent", "spent"], ["teach", "teaches", "taught", "taught"], ["wake", "wakes", "woke", "woken"],
    ["wear", "wears", "wore", "worn"], ["win", "wins", "won", "won"], ["begin", "begins", "began", "begun"],
    ["become", "becomes", "became", "become"], ["fall", "falls", "fell", "fallen"], ["keep", "keeps", "kept", "kept"],
    ["shut", "shuts", "shut", "shut"], ["fly", "flies", "flew", "flown"], ["draw", "draws", "drew", "drawn"],
    ["drive", "drives", "drove", "driven"], ["throw", "throws", "threw", "thrown"], ["lead", "leads", "led", "led"],
    ["feed", "feeds", "fed", "fed"], ["fight", "fights", "fought", "fought"], ["build", "builds", "built", "built"],
    ["cut", "cuts", "cut", "cut"], ["hurt", "hurts", "hurt", "hurt"], ["cost", "costs", "cost", "cost"],
    ["set", "sets", "set", "set"], ["sell", "sells", "sold", "sold"], ["shine", "shines", "shone", "shone"],
    ["be", "is", "was", "been"],
  ].forEach(([base, sForm, past, part]) => {
    const be = base === "be";
    addSurface(base, base, be ? "base" : "base", past, sForm);
    addSurface(sForm, base, be ? "be-present" : "s", past, sForm);
    addSurface(past, base, be ? "be-past" : "past", past, sForm);
    if (part !== past && part !== base) addSurface(part, base, "part", past, sForm);
    else if (!be && part === past) FORM.get(past).kind = FORM.get(past).kind || "past";
  });
  addSurface("am", "be", "be-present", "was", "is");
  addSurface("are", "be", "be-present", "were", "is");
  addSurface("was", "be", "be-past", "was", "is");
  addSurface("were", "be", "be-past", "were", "is");
  addSurface("been", "be", "part", "was", "is");
  "like love want need hate stay call look walk wait watch miss live open close turn ask seem show play start stop hope wish dream burn remember believe happen cry try die talk listen move change help work use pass pick pull push save share smile touch kiss fill roll follow answer enter reach arrive return cover trace learn point study enjoy finish decide sound belong worry carry marry plan".split(/\s+/).forEach((base) => {
    if (FORM.has(base)) return;
    const forms = regularForms(base);
    addSurface(base, base, "base", forms.past, forms.sForm);
    addSurface(forms.sForm, base, "s", forms.past, forms.sForm);
    addSurface(forms.past, base, "past", forms.past, forms.sForm);
  });
  "a an the i you he she it we they me him her us them my your his our their this that these those what who whose whom where when why how not no nor so too very just into onto over under again away about after before around through while because if then than there here out off up down on in at to of for from with without within and but or as is am are was were be been being do does did done have has had can could will would shall should may might must let's don't doesn't didn't i'm you're we're they're that's what's it's there's i'm gonna wanna gotta yeah ooh hmm baby neon midnight chorus melody streetlight window rain light love heart night day today tonight yesterday morning evening home house city street door room name road song line word story place way ground floor roof glass time minute hour year friend water air tea coffee train station cup sugar platform sunday hymn lantern elevator radio phone hand eye dream star moon sun sea ocean car boy girl voice world sky puddle lamp glow leave like hate need wrong so on".split(/\s+/).forEach((word) => SPELL.add(word));
  FORM.forEach((_, word) => SPELL.add(word));
  ["don't", "doesn't", "didn't", "it's", "what's", "that's", "there's", "i'm", "you're", "we're", "they're", "let's", "can't", "won't", "isn't", "aren't"].forEach((word) => SPELL.add(word));
  "late sad happy big small old young good bad new long short right left back still even never always something anything nothing everything someone anybody everybody people person thing things man men woman women child children house school money story part place fact group number life different important another receive separate definitely because beautiful tomorrow until really finally truly weird happiness friend problem mind guess kind type sort piece bit lot music letter dog cat dogs cats book books answer question sentence grammar love song rain night light heart city street door window home room name word line time day year car train phone dream star moon sun sea air tea coffee water hand eye girl boy voice world sky baby yeah neon chorus melody midnight gonna wanna gotta ooh hmm".split(/\s+/).forEach((word) => SPELL.add(word));

  function nounNumber(word) {
    const w = word.toLowerCase();
    if (PRON.get(w) === "3pl") return "3pl";
    if (/(ss|us|is)$/.test(w)) return "3sg";
    if (/(?:s|x|z|ch|sh)es$/.test(w) || /ies$/.test(w) || /[^s]s$/.test(w)) return "3pl";
    return "3sg";
  }
  function detectTense(text) {
    const t = String(text || "").toLowerCase();
    const pastCue = /\b(yesterday|last night|last week|last year|last time|ago|back then|that night|that day|this morning)\b/.test(t);
    const presCue = /\b(right now|every day|everyday|these days|today|tonight|now)\b/.test(t);
    if (pastCue && !presCue) return "past";
    if (presCue && !pastCue) return "present";
    let past = 0;
    let present = 0;
    (t.match(/[a-z']+/g) || []).forEach((word) => {
      const info = FORM.get(word);
      if (!info) return;
      if (info.kind === "past" || info.kind === "be-past") past += 1;
      if (info.kind === "s" || info.kind === "be-present") present += 1;
    });
    if (past >= 2 && present === 0) return "past";
    if (present >= 2 && past === 0) return "present";
    return null;
  }
  function spellCandidates(word) {
    const letters = "abcdefghijklmnopqrstuvwxyz";
    const out = [];
    for (let i = 0; i < word.length; i++) out.push(word.slice(0, i) + word.slice(i + 1));
    for (let i = 0; i < word.length - 1; i++) out.push(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
    for (let i = 0; i < word.length; i++) {
      for (let c = 0; c < letters.length; c++) {
        if (letters[c] === word[i]) continue;
        out.push(word.slice(0, i) + letters[c] + word.slice(i + 1));
      }
    }
    for (let i = 0; i <= word.length; i++) {
      for (let c = 0; c < letters.length; c++) out.push(word.slice(0, i) + letters[c] + word.slice(i));
    }
    return out;
  }
  function applyCase(from, to) {
    if (from === from.toUpperCase() && from.length > 1) return to.toUpperCase();
    if (from[0] === from[0].toUpperCase()) return to.charAt(0).toUpperCase() + to.slice(1);
    return to;
  }
  const TYPO = {
    recieve: "receive", seperate: "separate", definately: "definitely", becuase: "because", freind: "friend",
    wierd: "weird", untill: "until", realy: "really", finaly: "finally", truely: "truly", beatiful: "beautiful",
    tommorow: "tomorrow", tommorrow: "tomorrow", waht: "what", teh: "the", taht: "that", adn: "and", whta: "what",
    liek: "like", lik: "like", raain: "rain", lvoe: "love", htae: "hate", whats: "what's", thats: "that's",
    theres: "there's", youre: "you're", theyre: "they're", im: "I'm",
  };
  function spellLine(line) {
    return line.replace(/\b[A-Za-z]+(?:['’][A-Za-z]+)?\b/g, (token) => {
      const pretty = token.replace(/’/g, "'");
      const low = pretty.toLowerCase();
      if (SPELL.has(low) || FORM.has(low)) return token;
      if (TYPO[low]) {
        const fixed = applyCase(pretty, TYPO[low]);
        if (activeNotes) activeNotes.push("철자: " + token + " → " + fixed);
        return fixed;
      }
      if (low.includes("'") || low.length < 4) return token;
      const hits = [];
      spellCandidates(low).forEach((item) => {
        if (SPELL.has(item) || FORM.has(item)) hits.push(item);
      });
      const unique = [...new Set(hits)];
      if (unique.length !== 1) return token;
      const fixed = applyCase(pretty, unique[0]);
      if (activeNotes) activeNotes.push("철자: " + token + " → " + fixed);
      return fixed;
    });
  }
  function nextWord(tokens, index) {
    for (let i = index + 1; i < tokens.length; i++) if (tokens[i].word) return tokens[i].low;
    return "";
  }
  function prevWord(tokens, index) {
    for (let i = index - 1; i >= 0; i--) if (tokens[i].word) return tokens[i].low;
    return "";
  }
  function isPart(word) {
    const info = FORM.get(word);
    return !!info && (info.kind === "part" || info.kind === "past" || info.kind === "be-past");
  }
  function desired(low, person, tense, nxt) {
    if (NEG.has(low)) {
      if (tense === "past") return "didn't";
      if (low === "didn't" || low === "didnt") return tense === "present" ? (person === "3sg" ? "doesn't" : "don't") : "didn't";
      if (tense === "present" || low === "don't" || low === "doesn't" || low === "dont" || low === "doesnt") return person === "3sg" ? "doesn't" : "don't";
      return null;
    }
    const info = FORM.get(low);
    if (!info) return null;
    const pastBe = person === "1sg" || person === "3sg" ? "was" : "were";
    const presentBe = person === "1sg" ? "am" : person === "3sg" ? "is" : "are";
    if (info.base === "be") {
      if (tense === "past" || (tense !== "present" && info.kind === "be-past")) return pastBe;
      return presentBe;
    }
    if (HAVE.has(low) && isPart(nxt)) {
      if (tense === "past") return "had";
      if (tense === "present" || info.kind !== "past") return person === "3sg" ? "has" : "have";
      return "had";
    }
    if (tense === "past") return info.past;
    if (tense === "present") return person === "3sg" ? info.s : info.base;
    if (info.kind === "past" || info.kind === "part") return info.kind === "part" ? info.past : null;
    return person === "3sg" ? info.s : info.base;
  }
  function agreeLine(line, tense) {
    const tokens = [];
    const re = /[A-Za-z]+(?:['’][A-Za-z]+)?|[^A-Za-z]+/g;
    let match;
    while ((match = re.exec(line))) {
      const text = match[0];
      const word = /^[A-Za-z]/.test(text);
      tokens.push({ text, word, low: word ? text.toLowerCase().replace(/’/g, "'") : "" });
    }
    let subject = null;
    let det = false;
    let detPlural = false;
    let skip = false;
    let prep = false;
    tokens.forEach((tok, index) => {
      if (!tok.word) {
        if (/[.!?,;]/.test(tok.text)) { subject = null; det = false; skip = false; prep = false; }
        return;
      }
      const low = tok.low;
      if (BOUNDARY.has(low) || ASK.has(low)) { subject = null; det = false; detPlural = false; skip = false; prep = false; return; }
      if (prep) {
        if (DET.has(low) || ADJ.has(low)) return;
        prep = false;
        return;
      }
      if (PREP.has(low)) { prep = true; return; }
      if (skip) {
        if (FORM.has(low) || NEG.has(low)) skip = false;
        return;
      }
      if (DET.has(low)) {
        const follow = nextWord(tokens, index);
        if ((low === "this" || low === "that" || low === "these" || low === "those") && (FORM.has(follow) || NEG.has(follow))) {
          subject = low === "these" || low === "those" ? "3pl" : "3sg";
          det = false;
          return;
        }
        det = true;
        detPlural = low === "these" || low === "those";
        return;
      }
      if ((ADV.has(low) || ADJ.has(low)) && !(subject && FORM.has(low) && !det)) return;
      if (PRON.has(low)) { subject = PRON.get(low); det = false; return; }
      if (det) {
        subject = detPlural || nounNumber(low) === "3pl" ? "3pl" : "3sg";
        det = false;
        detPlural = false;
        return;
      }
      if (!subject && NOUNS.has(low)) { subject = nounNumber(low) === "3pl" ? "3pl" : "3sg"; return; }
      if (MODAL.has(low) || low === "to") { skip = true; return; }
      if (!subject && (FORM.get(low) && (FORM.get(low).base === "be" || FORM.get(low).base === "do"))) {
        const prev = prevWord(tokens, index);
        const follow = nextWord(tokens, index);
        if (ASK.has(prev) && PRON.has(follow)) {
          const person = PRON.get(follow);
          const fixed = desired(low, person, tense, "");
          if (fixed && fixed.toLowerCase() !== low) {
            tok.text = applyCase(tok.text, fixed);
            tok.low = fixed.toLowerCase();
            if (activeNotes) activeNotes.push("의문문에서는 뒤에 오는 대명사에 맞게 동사를 씁니다. you이면 are, do이고, she이면 is, does입니다.");
          }
          if (FORM.get(tok.low) && FORM.get(tok.low).base === "do") skip = true;
        }
      }
      if (!subject) return;
      const nxt = nextWord(tokens, index);
      const next = desired(low, subject, tense, nxt);
      if (!next || next.toLowerCase() === low) {
        if ((HAVE.has(low) && isPart(nxt)) || NEG.has(low)) skip = true;
        return;
      }
      tok.text = applyCase(tok.text, next);
      tok.low = next.toLowerCase();
      if (activeNotes) {
        if (tense === "past") activeNotes.push("문맥이 과거라서 동사를 과거형으로 맞췄습니다.");
        else if (tense === "present") activeNotes.push("문맥이 현재라서 동사를 현재형으로 맞췄습니다.");
        else if (subject === "3sg") activeNotes.push("주어가 3인칭 단수라서 be동사는 is 또는 was를 쓰고, 일반 동사에는 -s를 붙입니다.");
        else activeNotes.push("주어에 맞게 동사를 고쳤습니다.");
      }
      if (NEG.has(tok.low) || (HAVE.has(tok.low) && isPart(nxt))) skip = true;
    });
    return tokens.map((tok) => tok.text).join("");
  }
  function timeCue(line) {
    const t = String(line || "").toLowerCase();
    const past = /\b(yesterday|last night|last week|last year|last time|ago|back then|that night|that day|this morning)\b/.test(t);
    const present = /\b(right now|every day|everyday|these days|today|tonight|now)\b/.test(t);
    if (past && !present) return "past";
    if (present && !past) return "present";
    return null;
  }
  function polishLyrics(text) {
    const raw = String(text || "").replace(/\r/g, "").split("\n");
    const notes = [];
    let carry = null;
    const out = raw.map((line) => {
      const trimmed = line.trim();
      if (!trimmed) { carry = null; return ""; }
      const cue = timeCue(trimmed);
      activeTense = cue || carry || detectTense(trimmed);
      carry = cue;
      const after = polishLine(trimmed);
      if (after !== trimmed) notes.push({ before: trimmed, after, messages: [...new Set(activeNotes || [])] });
      return after;
    });
    activeTense = null;
    activeNotes = null;
    return { text: out.join("\n").replace(/\n+$/g, ""), notes };
  }

  function polishLine(line) {
    activeNotes = [];
    const typed = String(line || "").replace(/\s{2,}/g, " ").trim();
    let s = fixTypos(typed);
    if (s !== typed) {
      const beforeWords = typed.split(/\s+/);
      const afterWords = s.split(/\s+/);
      for (let i = 0; i < afterWords.length; i++) {
        if (beforeWords[i] && beforeWords[i] !== afterWords[i]) activeNotes.push("철자: " + beforeWords[i] + " → " + afterWords[i]);
      }
    }
    s = spellLine(s);
    const base = "go|come|want|like|need|love|make|take|see|know|feel|try|say|keep|stay|shut|turn|fall|have|do|leave|run|sing|get|give|think";
    const inflected = "likes|loves|goes|comes|wants|needs|knows|sees|makes|takes|feels|says|keeps|stays|shuts|tries|has|does|leaves|runs|sings|gets|gives|thinks|turns|falls";
    const bare = { likes: "like", loves: "love", goes: "go", comes: "come", wants: "want", needs: "need", knows: "know", sees: "see", makes: "make", takes: "take", feels: "feel", says: "say", keeps: "keep", stays: "stay", shuts: "shut", tries: "try", has: "have", does: "do", leaves: "leave", runs: "run", sings: "sing", gets: "get", gives: "give", thinks: "think", turns: "turn", falls: "fall" };
    const fixes = [
      [new RegExp("\\b(he|she|it)\\s+(?:don['’]?t|dont|doesnt)\\b", "gi"), "$1 doesn't"],
      [new RegExp("\\b(don['’]?t|doesn['’]t|dont|doesnt)\\s+(" + inflected + ")\\b", "gi"), (_, aux, verb) => (/does/i.test(aux) ? "doesn't " : "don't ") + bare[verb.toLowerCase()]],
      [new RegExp("\\b(he|she|it)\\s+not\\s+(" + base + ")\\b", "gi"), (_, sub, verb) => sub + " doesn't " + verb.toLowerCase()],
      [new RegExp("\\b(I|you|we|they)\\s+not\\s+(" + base + ")\\b", "gi"), (_, sub, verb) => sub + " don't " + verb.toLowerCase()],
      [new RegExp("\\b(he|she|it)\\s+no\\s+(" + base + ")\\b", "gi"), (_, sub, verb) => sub + " doesn't " + verb.toLowerCase()],
      [new RegExp("\\b(I|you|we|they)\\s+no\\s+(" + base + ")\\b", "gi"), (_, sub, verb) => sub + " don't " + verb.toLowerCase()],
      [new RegExp("\\b(he|she|it)\\s+is\\s+(" + base + ")\\b", "gi"), (_, sub, verb) => sub + " " + withS(verb)],
      [new RegExp("\\b(I|you|we|they)\\s+(?:am|are)\\s+(" + base + ")\\b", "gi"), (_, sub, verb) => sub + " " + verb.toLowerCase()],
      [new RegExp("^me\\s+(" + base + ")\\b", "i"), (_, verb) => "I " + verb.toLowerCase()],
      [/\blets\s+to\s+/gi, "let's "],
      [/\b(he|she|it)\s+have\b/gi, "$1 has"],
      [/\bi\s+very\s+like\b/gi, "I really like"],
      [/\bmore\s+better\b/gi, "better"],
      [/\bmore\s+easier\b/gi, "easier"],
      [/\bmore\s+prettier\b/gi, "prettier"],
      [/\b(he|she|it)\s+go\b/gi, "$1 goes"],
      [/\b(he|she|it)\s+come\b/gi, "$1 comes"],
      [/\b(he|she|it)\s+want\b/gi, "$1 wants"],
      [/\b(he|she|it)\s+like\b/gi, "$1 likes"],
      [/\b(he|she|it)\s+need\b/gi, "$1 needs"],
      [/\b(he|she|it)\s+love\b/gi, "$1 loves"],
      [/\b(he|she|it)\s+make\b/gi, "$1 makes"],
      [/\b(he|she|it)\s+take\b/gi, "$1 takes"],
      [/\b(he|she|it)\s+see\b/gi, "$1 sees"],
      [/\b(he|she|it)\s+know\b/gi, "$1 knows"],
      [/\b(he|she|it)\s+feel\b/gi, "$1 feels"],
      [/\b(he|she|it)\s+try\b/gi, "$1 tries"],
      [/\b(he|she|it)\s+say\b/gi, "$1 says"],
      [/\b(he|she|it)\s+keep\b/gi, "$1 keeps"],
      [/\b(he|she|it)\s+stay\b/gi, "$1 stays"],
      [/\b(he|she|it)\s+shut\b/gi, "$1 shuts"],
      [/\b(everything|everyone|someone|somebody|everybody|nothing|nobody|anyone|anybody)\s+(go|come|want|like|need|love|make|take|see|know|feel|try|say|keep|stay|shut|turn|fall)\b/gi, (_, sub, verb) => sub + " " + withS(verb)],
      [/\ba\s+([aeiou]\w*)/gi, "an $1"],
      [/\ban\s+([^aeiou\s]\w*)/gi, "a $1"],
      [/\bdiscuss\s+about\b/gi, "discuss"],
      [/\breturn\s+back\b/gi, "return"],
      [/\bi\s+am\s+agree\b/gi, "I agree"],
      [/\bpeople\s+is\b/gi, "people are"],
      [/\b(they|we|you)\s+was\b/gi, (_, sub) => sub + " were"],
      [/\b(I|you|we|they)\s+has\b/g, "$1 have"],
      [/\bdont\b/g, "don't"],
      [/\bcant\b/g, "can't"],
      [/\bwont\b/g, "won't"],
      [/\bdoesnt\b/g, "doesn't"],
      [/\bisnt\b/g, "isn't"],
      [/\bits\s+(a|the|so|not|time|okay|ok|just)\b/gi, "it's $1"],
      [/\bwant\s+(go|see|be|know|feel|make|take|come|sing|stay|leave|run)\b/gi, "want to $1"],
      [/\blet's\s+to\s+/gi, "let's "],
      [/\bto\s+going\b/gi, "to go"],
      [/\bexplain\s+me\b/gi, "tell me"],
      [/\b(kind|type|sort|piece|bit|lot)\s+(on|in|at)\b/gi, "$1 of"],
      [/\btell me your mind\b/gi, "tell me what's on your mind"],
      [/(^|[.!?]\s+|,\s+)(?:use|used)\s+to\b/gi, (_, lead) => {
        if (activeNotes) activeNotes.push("used to 앞에는 주어가 필요합니다. 주어가 없으면 I를 씁니다.");
        return lead + "I used to";
      }],
    ];
    fixes.forEach(([re, to]) => {
      s = s.replace(re, to);
    });
    s = agreeLine(s, activeTense);
    if (s !== typed && !(activeNotes || []).length) {
      const beforeWords = typed.split(/\s+/);
      const afterWords = s.split(/\s+/);
      for (let i = 0; i < afterWords.length; i++) {
        if (!beforeWords[i] || beforeWords[i] === afterWords[i]) continue;
        const info = FORM.get(beforeWords[i].toLowerCase()) || FORM.get(afterWords[i].toLowerCase());
        if (/^on$/i.test(beforeWords[i]) && /^of$/i.test(afterWords[i])) activeNotes.push("kind, type, sort 뒤에는 on이 아니라 of가 옵니다.");
        else if (info && info.base === "be") activeNotes.push("주어에 맞는 be동사를 썼습니다. 3인칭 단수는 is 또는 was입니다.");
        else if (/^(do|does|did)n'?t$/i.test(beforeWords[i]) || /^(do|does|did)n'?t$/i.test(afterWords[i])) activeNotes.push("주어가 3인칭 단수면 doesn't를 쓰고, 과거 문맥이면 didn't를 씁니다.");
        else if (info && activeTense === "past") activeNotes.push("문맥이 과거라서 동사를 과거형으로 맞췄습니다.");
        else if (info && activeTense === "present") activeNotes.push("문맥이 현재라서 동사를 현재형으로 맞췄습니다.");
        else if (info) activeNotes.push("주어에 맞게 동사를 고쳤습니다.");
        else activeNotes.push("어법에 맞게 고쳤습니다.");
        break;
      }
    }
    return s;
  }
  function grammarNotes(line) {
    return GRAMMAR.filter((rule) => rule.re.test(line)).map((rule) => rule.msg);
  }
  function feedback(song) {
    const items = [];
    const goods = [];
    const all = [];
    SECTIONS.forEach(([name, ko]) => {
      const lines = splitLines(song.sections && song.sections[name]);
      if (!lines.length) {
        if (name === "chorus") {
          items.push({
            level: "fix",
            section: name,
            title: ko,
            messages: ["팝송은 코러스가 중심입니다. 두 줄 이상 채워 보세요."],
          });
        }
        return;
      }
      lines.forEach((line) => all.push(line));
      lines.forEach((line, index) => {
        const messages = [];
        if (/[가-힣]/.test(line)) messages.push("영어 팝 가사에 한글이 남아 있습니다. 뜻을 영어 문장으로 바꿔 보세요.");
        messages.push(...grammarNotes(line));
        const words = line.split(/\s+/).filter(Boolean);
        const syl = lineSyllables(line);
        if (words.length > 16 || syl > 20) {
          messages.push("한 줄이 깁니다. 팝 보컬은 보통 숨 한 번에 끝날 길이면 더 부릅니다.");
        }
        const polished = polishLine(line);
        if (messages.length || polished !== line) {
          items.push({
            level: "fix",
            section: name,
            lineIndex: index,
            title: ko,
            before: line,
            after: polished !== line ? polished : "",
            messages: messages.length ? messages : ["이 줄은 이렇게 다듬을 수 있습니다."],
          });
        }
      });
      let pairs = 0;
      let chances = 0;
      for (let i = 0; i < lines.length - 1; i++) {
        const a = rhymeKey(lastWord(lines[i]));
        const b = rhymeKey(lastWord(lines[i + 1]));
        if (a && b) {
          chances++;
          if (a === b) pairs++;
        }
      }
      if (lines.length >= 4 && chances >= 1 && pairs === 0) {
        items.push({
          level: "tip",
          section: name,
          title: ko,
          messages: ["이웃한 줄의 끝소리가 아직 느슨합니다. night/light, know/glow처럼 모음이 같으면 코러스가 붙습니다."],
        });
      } else if (pairs >= 2) {
        goods.push(ko + "의 끝소리가 맞고 있습니다.");
      }
      if (name === "chorus") {
        const head = lines[0].split(/\s+/).slice(0, 4).join(" ").toLowerCase();
        const again = lines.slice(1).some((line) => line.toLowerCase().includes(head.slice(0, 12)));
        if (lines[0] && (lines[1] || "").toLowerCase().startsWith(lines[0].toLowerCase().slice(0, 8)) || again) {
          goods.push("코러스에 반복이 있어 따라 부르기 좋습니다.");
        }
      }
    });
    const blob = all.join("\n").toLowerCase();
    (song.keywords || []).forEach((raw) => {
      const word = String(raw || "").trim();
      if (!word) return;
      if (isCleanEnglish(word)) {
        if (!blob.includes(word.toLowerCase())) {
          items.push({
            level: "tip",
            section: "verse1",
            title: "키워드",
            messages: ["넣고 싶은 말 ‘" + word + "’이 가사에 없습니다. ‘a song for " + word.toLowerCase() + "’처럼 명사 자리에 넣어 보세요."],
          });
        }
      } else {
        const tokens = detectTokens(word);
        const en = tokens.length ? TOKEN_EN[tokens[0]] : "";
        const piece = en.replace(/^the\s+|^a\s+/, "");
        if (piece && !blob.includes(piece)) {
          items.push({
            level: "tip",
            section: "verse1",
            title: "키워드",
            messages: ["‘" + word + "’은 영어 가사에서 ‘" + en + "’로 자연스럽습니다. 그 말이 아직 보이지 않습니다."],
          });
        }
      }
    });
    if ((song.level || "beginner") === "beginner") {
      const long = all.find((line) => lineSyllables(line) > 16);
      if (long) {
        items.push({
          level: "tip",
          section: "chorus",
          title: "입문",
          messages: ["입문 단계라면 한 줄을 8–12음절 안에 두면 부르기도, 고치기도 쉽습니다."],
        });
      }
    }
    return { items, goods };
  }

  function intentOf(text) {
    if (/운율|라임|각운|끝소리|rhyme/i.test(text)) return "rhyme";
    if (/쉽게|입문|단순|쉬워|easier|simple/i.test(text)) return "simple";
    if (/브리지|bridge/i.test(text)) return "bridge";
    if (/코러스|훅|후렴|chorus|hook/i.test(text)) return "chorus";
    if (/장면|벌스|1절|버스|verse/i.test(text)) return "scene";
    if (/2절|둘째/i.test(text)) return "verse2";
    return "free";
  }
  function lineFromTokens(tokens, song) {
    const k = keywordPhrase(song, 0);
    if (tokens.includes("rain") && tokens.includes("window")) return "Rain on the window, I trace it slow";
    if (tokens.includes("goodbye")) return "This is a song for " + k + ", and for goodbye";
    if (tokens.includes("hope")) return "I sing about hope when I sing about " + k;
    if (tokens.includes("alone")) return "Even alone, I can sing about " + k;
    if (tokens.includes("love")) return "I sing about love, and about " + k;
    if (tokens.includes("courage")) return "I sing about courage, then about " + k;
    return "I sing about " + k + " when the room gets quiet";
  }
  function explain(tokens, intent) {
    const names = tokens.map((id) => TOKEN_KO[id]).filter(Boolean).slice(0, 3);
    const scene = names.length ? names.join(", ") : "브리프의 분위기";
    if (intent === "chorus") return "코러스는 반복되어도 좋습니다. " + scene + "을 훅 안에 넣어 두었습니다.";
    if (intent === "bridge") return "브리지는 코러스 전에 한 번 숨을 고르는 자리입니다. 말은 조금 달라도 감정은 이어지게 썼습니다.";
    if (intent === "verse2") return "2절은 1절과 같은 운율이되, 장면만 한 걸음 옮기면 됩니다.";
    return scene + " 장면을 영어 팝 문장으로 바꿨습니다. 괜찮은 덩어리만 가사에 넣으면 됩니다.";
  }
  function reply(song, raw, activeSection) {
    const text = String(raw || "").trim();
    const where = activeSection || "verse1";
    if (!text) {
      return { message: "장면이나 감정을 한 줄만 적어도 됩니다. 한글도 괜찮습니다.", suggestions: [] };
    }
    const intent = intentOf(text);
    const tokens = detectTokens([text, song.theme, song.message, ...(song.keywords || [])].join(" \n"));
    if (intent === "rhyme") {
      const report = feedback(song);
      const notes = report.items.filter((item) => item.messages.join(" ").includes("끝소리") || item.messages.join(" ").includes("운"));
      const goods = report.goods.filter((g) => g.includes("끝소리"));
      let message = notes.length
        ? notes.map((item) => item.title + ": " + item.messages[0]).join("\n")
        : "이웃한 줄의 끝소리가 크게 무너지진 않았습니다.";
      if (goods.length) message += "\n" + goods[0];
      message += "\n코러스를 소리 내어 읽고, 마지막 모음만 비교해 보세요.";
      return { message, suggestions: [] };
    }
    if (intent === "simple") {
      const gen = generate(Object.assign({}, song, { level: "beginner", variant: (song.variant || 0) + 3 }));
      return {
        message: "단어를 짧고 또박또박하게 다시 잡아 봤습니다. 통째로 바꾸거나, 한 파트만 넣어도 됩니다.",
        suggestions: [
          { section: "chorus", text: gen.sections.chorus, label: "쉬운 코러스" },
          { section: "verse1", text: gen.sections.verse1, label: "쉬운 1절" },
        ],
      };
    }
    const typedEnglish = /[a-z]/i.test(text) && !/[가-힣]/.test(text) && intent === "free";
    if (typedEnglish) {
      const polished = polishLine(text.replace(/\n/g, " "));
      const notes = grammarNotes(text);
      let message = notes.length ? notes.join(" ") : "문법상 크게 걸리는 곳은 없습니다.";
      if (polished !== text) message += " 팝 가사에 맞게 한 줄을 다듬어 두었습니다.";
      else message += " 그대로 넣어도 됩니다.";
      const gen = generate(song);
      return {
        message,
        suggestions: [
          { section: where, text: polished, label: "다듬은 줄" },
          { section: "chorus", text: gen.sections.chorus.split("\n")[0], label: "코러스 첫 줄과 비교" },
        ],
      };
    }
    const gen = generate(Object.assign({}, song, { variant: (song.variant || 0) + hashString(text) % 5 }));
    const suggestions = [];
    const scene = matchScene(detectTokens(text));
    if (intent !== "chorus" && scene) {
      suggestions.push({ section: "verse1", text: scene.lines.join("\n"), label: "장면" });
    }
    if (intent === "bridge") suggestions.push({ section: "bridge", text: gen.sections.bridge, label: "브리지" });
    else if (intent === "verse2") suggestions.push({ section: "verse2", text: gen.sections.verse2, label: "2절" });
    else if (intent !== "scene") suggestions.push({ section: "chorus", text: gen.sections.chorus, label: "코러스" });
    suggestions.push({ section: intent === "chorus" ? "chorus" : where, text: lineFromTokens(tokens, song), label: "한 줄" });
    return { message: explain(tokens, intent), suggestions };
  }
  function opening(song) {
    const mood = labelOf(MOODS, song.mood || "melancholy");
    const level = labelOf(LEVELS, song.level || "beginner");
    return "「" + (song.title || "이 곡") + "」 브리프를 기준으로 같이 쓰겠습니다. 분위기는 " + mood + ", 영어는 " + level + "에 맞춥니다. 한글 장면도 되고, 영어 한 줄을 주면 더 자연스럽게 고칩니다.";
  }
  function preset() {
    return {
      id: "preset-window-light",
      title: "Window Light",
      autoTitle: false,
      theme: "비 오는 밤, 창가의 불을 끄지 않고 남겨 두고 싶다",
      message: "완전히 끝나지 않은 마음",
      keywords: ["window", "light"],
      mood: "melancholy",
      level: "intermediate",
      genre: "pop",
      bpm: 92,
      key: "Am",
      vocal: { gender: "female", texture: "airy", tone: "soft" },
      mode: "feedback",
      variant: 0,
      melodySeed: 7,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      sections: {
        verse1: "Rain on the window, I trace it slow\nEvery little river knows where to go\nI say your name like I'm learning a tune\nThe streetlight flickers, then it finds the moon",
        pre: "Not yet, not now\nI can still see that window somehow",
        chorus: "Leave the light on, leave the light\nI am still walking through the night\nRain can cover every road I know\nI will find you by the glow",
        verse2: "Neon in the puddle, a tired kind of blue\nI keep the sentence I never gave you\nThe chorus arrives like a knock at the door\nI sing it once, then I don't ask for more",
        bridge: "Maybe love is a road I still know\nA little lamp in a window's glow\nI don't need the whole of you tonight\nJust the window, just the light",
        outro: "Leave the light on, leave the light\nI am almost home tonight",
      },
      chat: [],
    };
  }

  return {
    MOODS, LEVELS, GENRES, GENDERS, TEXTURES, TONES, SECTIONS,
    generate, feedback, polishLine, polishLyrics, reply, opening, preset,
    syllables: lineSyllables, splitLines, labelOf, makeTitle,
  };
})();
