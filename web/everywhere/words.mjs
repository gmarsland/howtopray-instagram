// The words of the Spanish and Portuguese prayer pages, and of the three English answer pages (23 December 2026).
// Bible verses. Spanish: Reina-Valera 1909 (public domain), word for word, with today's accents (á -> a, fué -> fue).
// Portuguese: Bíblia Livre (Creative Commons Attribution 3.0 Brazil), word for word.
// English: Berean Standard Bible (public domain), the same words as on /pray.
// Both translations were read at ebible.org on 23 December 2026.

const N = (w) => `<span class="nm say">${w}</span>`;

export const es = {
  lang: 'es', locale: 'es_419', path: 'es', picture: 'oracion-por-un-enfermo.jpg',
  title: 'Oración por un enfermo, con su nombre',
  description: 'Una oración corta para orar ahora por un enfermo, con su nombre, y otra si el enfermo eres tú. Gratis y sin registrarte. Con versículos de la Biblia y pasos sencillos.',
  skip: 'Ir a la oración', home: 'Cómo orar por los enfermos',
  nav: [['#por-alguien', 'Orar'], ['#como', 'Cómo orar'], ['#biblia', 'La Biblia'], ['/pray', 'English']],
  kicker: 'Jesús es el sanador',
  h1: 'Oración por un enfermo',
  lede: '¿Alguien que amas está enfermo? ¿O eres tú? Aquí tienes una oración sencilla para hacer ahora mismo. Es gratis y no tienes que registrarte.',
  toThem: 'Orar por alguien', toMe: 'Orar por mí',
  themId: 'por-alguien', meId: 'por-mi', howId: 'como', bibleId: 'biblia', sendId: 'enviar',
  themH: 'Ora por alguien que amas',
  nameLabel: 'Escribe su nombre', namePlace: 'Por ejemplo, María',
  nameNote: 'El nombre se queda en esta pantalla. No se envía ni se guarda.',
  blank: 'su nombre',
  them: [
    `Padre, gracias porque Tú eres el Señor que sana. Gracias porque puedo acercarme a Ti en el nombre de Jesús y traerte a ${N('su nombre')}.`,
    'Tu Palabra dice que Jesús llevó nuestras enfermedades y sufrió nuestros dolores, y que por su llaga fuimos nosotros curados.',
    'Jesús, un leproso te dijo: «Si quieres, puedes limpiarme». Y Tú le respondiste: «Quiero». Tú eres el mismo ayer, y hoy, y por los siglos.',
    `Por eso te lo pido con claridad: sana a ${N('su nombre')} por completo. Quita el dolor y el temor. Dale descanso esta noche.`,
    'En el nombre de Jesucristo de Nazaret, le hablo a esta enfermedad: vete.',
    'Gracias, Padre, porque me escuchas. Confío en que harás lo que has dicho. Toda la gloria es para Jesús. Amén.',
  ],
  copy: 'Copiar esta oración', copied: 'Copiada', pick: 'Ahora pulsa copiar',
  prayed: 'Hoy hice esta oración', thanks: 'Gracias por orar. Jesús es el sanador. Sigue pidiendo, y sigue viendo a tu médico.',
  counted: 'Solo contamos el toque. No preguntamos quién eres ni por quién oraste.',
  sendH: 'Invita a otros a orar',
  sendP: 'Compártela en el grupo de tu familia o de tu iglesia. Cada persona puede poner el nombre y orar.',
  sendMsg: 'Alguien que amo está enfermo. ¿Oras conmigo hoy? Esta es la oración, con un lugar para su nombre: ',
  sickH: 'Envíasela a la persona enferma',
  sickMsg: 'Hoy estoy orando por ti. No tienes que responder. Aquí hay una oración corta, por si quieres hacerla: ',
  wa: 'Enviar por WhatsApp', copyWords: 'Copiar el mensaje',
  howH: 'Cómo orar por un enfermo, paso a paso',
  howP: 'No tienes que ser pastor ni evangelista, ni haber estudiado en un instituto bíblico. Esta es la clave:',
  key: 'Busca lo que Dios ha dicho en su Palabra, pídele que haga lo que dijo, y confía en que lo hará.',
  steps: [
    ['Pide permiso.', '«¿Puedo orar por ti?» Si te dice que no, ámalo igual.'],
    ['Pregunta qué necesita.', '«¿Qué quieres que Jesús haga por ti?» Jesús le hizo la misma pregunta a un ciego (Marcos 10:51).'],
    ['Pon tu mano con respeto.', 'Pregunta antes. Una mano en el hombro es suficiente. En el hospital, no toques sondas ni vendajes.'],
    ['Ora la Palabra y pide.', 'Di lo que Dios ha dicho y pídele con claridad lo que esa persona necesita. Que sea corto.'],
    ['Habla en el nombre de Jesús.', 'Dile a la enfermedad o al dolor que se vaya, en el nombre de Jesucristo de Nazaret.'],
    ['Pregunta de nuevo.', '«¿Qué ha cambiado?»'],
    ['Ora otra vez.', 'Si está mejor, pero no del todo, ora de nuevo. Jesús puso sus manos dos veces sobre un ciego (Marcos 8:22-25).'],
    ['Da gracias.', 'Pase lo que pase, dale la gloria a Dios.'],
    ['Que lo confirme su médico.', 'Si cree que ha sido sanado, anímalo a confirmarlo con su médico antes de cambiar cualquier medicina o tratamiento.'],
  ],
  meH: 'Si el enfermo eres tú',
  meP: 'No es tu culpa, y Dios no te ha olvidado. Ora despacio. Puedes parar y descansar en cualquier línea.',
  me: [
    'Padre, gracias porque Tú eres el Señor que sana. Vengo a Ti tal como soy, en el nombre de Jesús.',
    'Tú sabes lo que me pasa. Sabes lo que me duele y lo que me da miedo. Te lo entrego todo.',
    'Tu Palabra dice que Jesús llevó nuestras enfermedades, y que por su llaga fuimos nosotros curados. Jesús, Tú dijiste: «Quiero». Tú no has cambiado.',
    'Por eso te lo pido con claridad: sáname por completo. Quita este dolor. Dame descanso esta noche.',
    'En el nombre de Jesucristo de Nazaret, le hablo a esta enfermedad: vete.',
    'Gracias, Padre, porque me escuchas. Confío en que harás lo que has dicho. Toda la gloria es para Jesús. Amén.',
  ],
  bibleH: 'Lo que Dios ha dicho', bibleP: 'Lee estos versículos en voz alta. Son sus palabras.',
  verses: [
    ['Y un leproso vino a él, rogándole; e hincada la rodilla, le dice: Si quieres, puedes limpiarme. Y Jesús, teniendo misericordia de él, extendió su mano, y le tocó, y le dice: Quiero, sé limpio.', 'Marcos 1:40-41'],
    ['Bendice, alma mía a Jehová, y no olvides ninguno de sus beneficios. Él es quien perdona todas tus iniquidades, el que sana todas tus dolencias.', 'Salmo 103:2-3'],
    ['Mas él herido fue por nuestras rebeliones, molido por nuestros pecados: el castigo de nuestra paz sobre él; y por su llaga fuimos nosotros curados.', 'Isaías 53:5'],
    ['Sáname, oh Jehová, y seré sano; sálvame, y seré salvo: porque tú eres mi alabanza.', 'Jeremías 17:14'],
    ['Cercano está Jehová a los quebrantados de corazón; y salvará a los contritos de espíritu.', 'Salmo 34:18'],
    ['Jesucristo es el mismo ayer, y hoy, y por los siglos.', 'Hebreos 13:8'],
  ],
  waitH: 'Si has orado y todavía esperas',
  wait: ['Nunca culpes a la persona enferma. Tampoco te culpes tú. No tengo todas las respuestas. Los apóstoles tampoco las tenían.', 'Sigue pidiendo. Pide a tu iglesia que ore contigo.'],
  waitVerse: ['¿Está alguno enfermo entre vosotros? llame a los ancianos de la iglesia, y oren por él, ungiéndole con aceite en el nombre del Señor.', 'Santiago 5:14'],
  care: 'Sigue viendo a tu médico y sigue el tratamiento que te han indicado. En una emergencia, llama primero a los servicios de emergencia.',
  bookH: 'El libro detrás de esta página',
  bookP: 'Estas oraciones siguen el modelo del libro «How to Pray for the Sick and Expect a Miracle», de Graham Marsland. No están copiadas del libro: son más cortas y tienen líneas nuevas, escritas con ayuda de inteligencia artificial. Por ahora, el libro está solo en inglés. Si lees inglés, puedes escuchar gratis el audiolibro completo.',
  bookA: 'Escuchar el audiolibro gratis (en inglés)', bookB: 'Ver el libro impreso (en inglés)',
  glory: 'Jesús es el sanador.', privacy: 'Privacidad (en inglés)', follow: 'Síguenos:', other: ['/pt', 'pt', 'Português'],
  made: 'Traducido del inglés con ayuda de inteligencia artificial. Versículos de la Reina-Valera 1909, con los acentos de hoy. Si ves un error, <a href="mailto:graham@howtoprayforthesickandexpectamiracle.com?subject=Espa%C3%B1ol">escríbenos</a>, por favor.',
};

export const pt = {
  lang: 'pt-BR', locale: 'pt_BR', path: 'pt', picture: 'oracao-por-um-enfermo.jpg',
  title: 'Oração por um enfermo, com o nome da pessoa',
  description: 'Uma oração curta para fazer agora por um enfermo, com o nome da pessoa, e outra se o enfermo é você. Grátis e sem cadastro. Com versículos da Bíblia e passos simples.',
  skip: 'Ir para a oração', home: 'Como orar pelos enfermos',
  nav: [['#por-alguem', 'Orar'], ['#como', 'Como orar'], ['#biblia', 'A Bíblia'], ['/pray', 'English']],
  kicker: 'Jesus é quem cura',
  h1: 'Oração por um enfermo',
  lede: 'Alguém que você ama está doente? Ou é você? Aqui está uma oração simples para fazer agora mesmo. É grátis e você não precisa se cadastrar.',
  toThem: 'Orar por alguém', toMe: 'Orar por mim',
  themId: 'por-alguem', meId: 'por-mim', howId: 'como', bibleId: 'biblia', sendId: 'enviar',
  themH: 'Ore por alguém que você ama',
  nameLabel: 'Escreva o nome da pessoa', namePlace: 'Por exemplo, Maria',
  nameNote: 'O nome fica só nesta tela. Ele não é enviado nem guardado.',
  blank: 'nome da pessoa',
  them: [
    `Pai, eu Te agradeço porque Tu és o Senhor que sara. Eu Te agradeço porque posso chegar a Ti em nome de Jesus. Eu coloco ${N('nome da pessoa')} diante de Ti.`,
    'A Tua Palavra diz que Jesus tomou sobre si as nossas enfermidades e levou as nossas dores, e que por suas feridas fomos curados.',
    'Jesus, um leproso Te disse: “Se queres, podes limpar-me”. E Tu respondeste: “Quero”. Tu és o mesmo ontem, hoje e eternamente.',
    `Por isso eu Te peço com clareza: cura ${N('nome da pessoa')} por completo. Tira a dor e o medo. Dá descanso esta noite.`,
    'Em nome de Jesus Cristo de Nazaré, eu falo a esta enfermidade: vai embora.',
    'Eu Te agradeço, Pai, porque Tu me ouves. Confio que farás o que disseste. Toda a glória é de Jesus. Amém.',
  ],
  copy: 'Copiar esta oração', copied: 'Copiada', pick: 'Agora toque em copiar',
  prayed: 'Hoje eu fiz esta oração', thanks: 'Obrigado por orar. Jesus é quem cura. Continue pedindo, e continue indo ao médico.',
  counted: 'Só contamos o toque. Não perguntamos quem você é, nem por quem orou.',
  sendH: 'Convide outros para orar',
  sendP: 'Compartilhe no grupo da família ou da igreja. Cada pessoa pode colocar o nome e orar.',
  sendMsg: 'Alguém que eu amo está doente. Você ora comigo hoje? Esta é a oração, com um lugar para o nome: ',
  sickH: 'Envie para a pessoa que está doente',
  sickMsg: 'Hoje estou orando por você. Não precisa responder. Aqui está uma oração curta, se você quiser fazer: ',
  wa: 'Enviar pelo WhatsApp', copyWords: 'Copiar a mensagem',
  howH: 'Como orar por um enfermo, passo a passo',
  howP: 'Você não precisa ser pastor nem evangelista, nem ter estudado em um seminário. Esta é a chave:',
  key: 'Descubra o que Deus disse na Sua Palavra, peça que Ele faça o que disse e confie que Ele fará.',
  steps: [
    ['Peça permissão.', '“Posso orar por você?” Se a pessoa disser que não, ame-a do mesmo jeito.'],
    ['Pergunte do que ela precisa.', '“O que você quer que Jesus faça por você?” Jesus fez a mesma pergunta a um cego (Marcos 10:51).'],
    ['Coloque a mão com respeito.', 'Pergunte antes. Uma mão no ombro basta. No hospital, não toque em sondas nem em curativos.'],
    ['Ore a Palavra e peça.', 'Diga o que Deus disse e peça com clareza o que a pessoa precisa. Seja breve.'],
    ['Fale em nome de Jesus.', 'Diga à enfermidade ou à dor que vá embora, em nome de Jesus Cristo de Nazaré.'],
    ['Pergunte de novo.', '“O que mudou?”'],
    ['Ore outra vez.', 'Se melhorou, mas não de todo, ore de novo. Jesus colocou as mãos duas vezes sobre um cego (Marcos 8:22-25).'],
    ['Dê graças.', 'Aconteça o que acontecer, dê a glória a Deus.'],
    ['Confirme com o médico.', 'Se a pessoa acredita que foi curada, incentive-a a confirmar com o médico antes de mudar qualquer remédio ou tratamento.'],
  ],
  meH: 'Se quem está doente é você',
  meP: 'A culpa não é sua, e Deus não se esqueceu de você. Ore devagar. Você pode parar e descansar em qualquer linha.',
  me: [
    'Pai, eu Te agradeço porque Tu és o Senhor que sara. Venho a Ti como estou, em nome de Jesus.',
    'Tu sabes o que está acontecendo comigo. Sabes o que me dói e o que me dá medo. Eu Te entrego tudo.',
    'A Tua Palavra diz que Jesus tomou sobre si as nossas enfermidades, e que por suas feridas fomos curados. Jesus, Tu disseste: “Quero”. Tu não mudaste.',
    'Por isso eu Te peço com clareza: cura-me por completo. Tira esta dor. Dá-me descanso esta noite.',
    'Em nome de Jesus Cristo de Nazaré, eu falo a esta enfermidade: vai embora.',
    'Eu Te agradeço, Pai, porque Tu me ouves. Confio que farás o que disseste. Toda a glória é de Jesus. Amém.',
  ],
  bibleH: 'O que Deus disse', bibleP: 'Leia estes versículos em voz alta. São palavras Dele.',
  verses: [
    ['E um leproso aproximou-se dele, rogando-lhe, pondo-se de joelhos diante dele, e dizendo-lhe: “Se queres, podes limpar-me”. E Jesus, movido de compaixão, estendeu a mão, tocou-o, e disse-lhe: “Quero; sê limpo”.', 'Marcos 1:40-41'],
    ['Bendize ao SENHOR, ó minha alma; e não te esqueças de nenhum de seus benefícios. Ele é o que perdoa todas as tuas perversidades, e te sara de todas as tuas enfermidades.', 'Salmo 103:2-3'],
    ['Porém ele foi ferido por nossas transgressões, e esmagado por nossas perversidades; o castigo que nos traz a paz estava sobre ele, e por suas feridas fomos curados.', 'Isaías 53:5'],
    ['Sara-me, ó SENHOR, e serei sarado; salva-me, e serei salvo; pois tu és meu louvor.', 'Jeremias 17:14'],
    ['O SENHOR está perto dos quebrantados de coração, e salva os contritos de espírito.', 'Salmo 34:18'],
    ['Jesus Cristo é o mesmo ontem, hoje, e eternamente.', 'Hebreus 13:8'],
  ],
  waitH: 'Se você orou e ainda está esperando',
  wait: ['Nunca culpe a pessoa doente. Também não se culpe. Eu não tenho todas as respostas. Os apóstolos também não tinham.', 'Continue pedindo. Peça à sua igreja que ore com você.'],
  waitVerse: ['Alguém entre vós está doente? Chame os anciãos da igreja, e orem sobre ele, ungindo-o com azeite no nome do Senhor.', 'Tiago 5:14'],
  care: 'Continue indo ao médico e siga o tratamento que lhe foi indicado. Em uma emergência, ligue primeiro para os serviços de emergência.',
  bookH: 'O livro por trás desta página',
  bookP: 'Estas orações seguem o modelo do livro “How to Pray for the Sick and Expect a Miracle”, de Graham Marsland. Elas não são copiadas do livro: são mais curtas e têm linhas novas, escritas com a ajuda de inteligência artificial. Por enquanto, o livro está só em inglês. Se você lê inglês, pode ouvir grátis o audiolivro completo.',
  bookA: 'Ouvir o audiolivro grátis (em inglês)', bookB: 'Ver o livro impresso (em inglês)',
  glory: 'Jesus é quem cura.', privacy: 'Privacidade (em inglês)', follow: 'Siga:', other: ['/es', 'es', 'Español'],
  made: 'Traduzido do inglês com a ajuda de inteligência artificial. Versículos da <a href="https://sites.google.com/site/biblialivre/" rel="noopener">Bíblia Livre</a> (Diego Santos, Mario Sérgio e Marco Teles), <a href="https://creativecommons.org/licenses/by/3.0/br/" rel="noopener">CC BY 3.0 BR</a>. Se você encontrar um erro, <a href="mailto:graham@howtoprayforthesickandexpectamiracle.com?subject=Portugu%C3%AAs">escreva para nós</a>, por favor.',
};

// ---------------- the English pages ----------------
const S = 'https://howtoprayforthesickandexpectamiracle.com';
const v = (t, r) => `<blockquote class="verse"><p>${t}</p><cite class="ref">${r}</cite></blockquote>`;
const care = '<p class="keep">Please keep seeing your doctor and following any treatment you have been prescribed. In an emergency, call emergency services first.</p>';
const made = '<p class="small muted">Drafted with the help of artificial intelligence. Scripture from the Berean Standard Bible.</p>';
const NM = N('their name');
const band = (id, mist, inner) => `<section class="band${mist ? ' mist' : ''}"${id ? ` id="${id}"` : ''}><div class="wrap narrow stack">\n${inner}\n</div></section>`;
const news = 'I have just heard, and I am so sorry. I am praying for you today. You do not need to answer. When you are ready, this may help: ' + S + '/for-you?utm_source=news';
const day = (n, h, verse, ref, p) => `<li><div class="stack"><h3>Day ${n}. ${h}</h3>${v(verse, ref)}<p class="pray-it">${p}</p></div></li>`;

export const english = [
  {
    path: 'someone-i-love-is-sick', picture: 'someone-you-love-is-sick.jpg',
    title: 'Someone you love is sick: how to pray today',
    description: 'You have just heard that someone you love is sick. A short prayer with their name, what to say to them, how to help, and a prayer for each of the next seven days. Free.',
    h1: 'Someone you love is sick',
    kicker: 'The day you hear',
    lede: 'Perhaps you heard an hour ago, and you do not know what to do first. You can pray for them now, before you do anything else.',
    acts: [['#now', 'Pray for them now'], ['#say', 'What do I say to them?']],
    body: [
      band('now', false, `<h2>Pray for them now</h2>
<p>If they are in danger, call emergency services first. Then pray.</p>
<label class="nm-label" for="nm">Their first name</label>
<input id="nm" class="nm-in" type="text" autocomplete="off" autocapitalize="words" placeholder="For example, Sarah">
<p class="small muted">The name stays on this screen. It is not sent or saved.</p>
<div class="prayer" id="p-now">
<p>Father, I have just heard about ${NM}, and I am bringing them straight to You.</p>
<p>You are the LORD who heals. When Jesus saw the sick, He had compassion on them and healed them.</p>
<p>I ask You to heal ${NM}. Take away the pain and the fear. Give the doctors and nurses wisdom. Be close to everyone who loves ${NM}.</p>
<p>In the name of Jesus Christ of Nazareth, I speak to this sickness: go.</p>
<p>Thank You, Father, that You hear me. I expect You to do what You have said. All the glory goes to Jesus. Amen.</p>
</div>
<p class="acts"><button type="button" class="btn cp" data-from="p-now">Copy this prayer</button>PRAYED <a class="btn line" href="/pray?utm_source=news-page#them">Pray it slowly, step by step</a></p>`),
      band('say', true, `<h2>What do I say to them?</h2>
<p>You do not need perfect words. A few true ones are enough. You could send this now.</p>
<p class="msg" id="m-news">${news}</p>
<p class="acts"><a class="btn" href="https://wa.me/?text=${encodeURIComponent(news)}">Send by WhatsApp</a> <a class="btn" href="sms:?&amp;body=${encodeURIComponent(news)}">Send by text message</a> <button type="button" class="btn line cp" data-from="m-news">Copy the words</button></p>
<h3>Four things better left unsaid</h3>
<ul class="its">
<li><strong>“Everything happens for a reason.”</strong> They may hear that God wanted this.</li>
<li><strong>“You just need more faith.”</strong> Never put that on someone who is sick. If anyone’s faith is going to be examined, let it be ours.</li>
<li><strong>“I know exactly how you feel.”</strong> Ask them how they feel, and listen.</li>
<li><strong>“You will be fine.”</strong> You cannot promise that. You can promise to keep asking God.</li>
</ul>`),
      band('help', false, `<h2>What can I do, besides pray?</h2>
<p>“Let me know if you need anything” gives a tired person one more thing to do. Offer one thing, on one day.</p>
<ul class="its">
<li>“I am bringing dinner on Thursday. Shall I leave it at the door?”</li>
<li>“I can drive you to the appointment on Monday.”</li>
<li>“I will take the children on Saturday morning.”</li>
<li>“I am at the shops. What can I bring you?”</li>
</ul>
<p>Remember the person looking after them. They are often tired and afraid, and nobody asks.</p>
<p>Four men once carried a paralysed man to Jesus, on his mat, through a crowd and a roof (Mark 2:3-5). Your meal, or your lift to the hospital, is a corner of the mat.</p>`),
      band('visit', true, `<h2>When you see them</h2>
<p>Keep it short, and ask before you pray. Two questions are enough to begin.</p>
<div class="stand"><p>“Can I pray for you?”</p><p>“What would you like Jesus to do for you?”</p></div>
<p>Then ask Jesus plainly for that one thing. You do not need to be a pastor, an evangelist or a Bible college graduate.</p>
<p><a href="/how-to-pray-for-a-sick-friend">How to pray for a sick friend, step by step, and what to do in hospital</a></p>`),
      band('week', false, `<h2>Seven days of praying for them</h2>
<p>It is easy to pray on the first day. Be the one who is still praying on the seventh. Save this page, and come back each morning.</p>
<ol class="week">
${day(1, 'God is their healer', 'For I am the LORD who heals you.', 'Exodus 15:26', `Father, be the healer of ${NM} today.`)}
${day(2, 'Jesus is willing', 'Moved with compassion, Jesus reached out His hand and touched the man. “I am willing,” He said. “Be clean!”', 'Mark 1:41', `Jesus, reach out Your hand to ${NM} today.`)}
${day(3, 'He carried it', 'But He was pierced for our transgressions, He was crushed for our iniquities; the punishment that brought us peace was upon Him, and by His stripes we are healed.', 'Isaiah 53:5', `Jesus, You carried this. I ask You to lift it from ${NM}.`)}
${day(4, 'Tell Him everything', 'Trust in Him at all times, O people; pour out your hearts before Him. God is our refuge.', 'Psalm 62:8', 'Father, this is how I really feel about it. Then tell Him.')}
${day(5, 'Distance is no barrier', 'He sent forth His word and healed them; He rescued them from the Pit.', 'Psalm 107:20', `Father, send Your word to ${NM} today, wherever they are.`)}
${day(6, 'Ask plainly', 'Heal me, O LORD, and I will be healed; save me, and I will be saved, for You are my praise.', 'Jeremiah 17:14', `Father, heal ${NM}. You are my praise.`)}
${day(7, 'Do not stop', 'Let us not grow weary in well-doing, for in due time we will reap a harvest if we do not give up.', 'Galatians 6:9', `Father, I will keep asking You for ${NM}. Give us both strength.`)}
</ol>
<p>On the eighth day, begin again. Tell them you are still praying.</p>`),
      band('waiting', true, `<h2>If nothing seems to change</h2>
<p>They are not to blame, and neither are you. I will not pretend to have every answer. Neither did the apostles.</p>
<p>Keep asking, and ask others to pray with you. Ask your church to pray too.</p>
${care}
<h3>More help</h3>
<ul class="more"><li><a href="/prayer-for-healing">Prayers for hospital, before an operation, and far away</a></li><li><a href="/prayer-for-my-sick-child">When it is your child who is sick</a></li><li><a href="/cards">Prayer cards to send</a></li></ul>
${made}`),
    ],
  },
  {
    path: 'prayer-for-my-sick-child', picture: 'prayer-for-my-sick-child.jpg',
    title: 'A prayer for my sick child',
    description: 'You can pray for your sick child in your own words, even when you are frightened. A short prayer with their name, what God has said, and five plain steps for today. Free.',
    h1: 'A prayer for my sick child',
    kicker: 'For a mother or a father',
    lede: 'You can pray honestly, in your own words, even when you are frightened. If you have no words left, borrow these.',
    acts: [['#now', 'Pray for my child now'], ['#today', 'What to do today']],
    body: [
      band('now', false, `<h2>Pray for your child now</h2>
<p>If your child needs urgent help, call emergency services first. Then pray.</p>
<label class="nm-label" for="nm">Your child’s first name</label>
<input id="nm" class="nm-in" type="text" autocomplete="off" autocapitalize="words" placeholder="For example, Sam">
<p class="small muted">The name stays on this screen. It is not sent or saved.</p>
<div class="prayer" id="p-now">
<p>Father, You love ${NM} even more than I do. I am frightened, and I am bringing ${NM} to You.</p>
<p>Jesus, a father once cried out to You for his son, “I do believe; help my unbelief!” You did not turn him away. That is my prayer too.</p>
<p>I ask You to heal ${NM} completely. Take away the pain. Give ${NM} rest tonight, and give the doctors and nurses wisdom.</p>
<p>In the name of Jesus Christ of Nazareth, I speak to this sickness: go.</p>
<p>Thank You, Father, that You hear me. All the glory goes to Jesus. Amen.</p>
</div>
<p class="acts"><button type="button" class="btn cp" data-from="p-now">Copy this prayer</button>PRAYED</p>`),
      band('', true, `<h2>What God has said</h2>
<p>A father brought his son to Jesus. He was not sure that Jesus could help, and he said so.</p>
${v('“If You can?” echoed Jesus. “All things are possible to him who believes!” Immediately the boy’s father cried out, “I do believe; help my unbelief!”', 'Mark 9:23-24')}
<p>That father did not pretend. He brought Jesus the faith he had, and the doubt he had. Jesus healed the boy.</p>
<p>Jesus also spoke about parents like you.</p>
${v('So if you who are evil know how to give good gifts to your children, how much more will your Father in heaven give good things to those who ask Him!', 'Matthew 7:11')}
<p>You want good things for your child. So ask Him. And tell Him everything.</p>
${v('Trust in Him at all times, O people; pour out your hearts before Him. God is our refuge.', 'Psalm 62:8')}`),
      band('today', false, `<h2>What to do today</h2>
<ol class="road one">
<li><div><b>Ask your child.</b> <span>If they are old enough to answer, ask, “Can I pray for you?” and “What would you like Jesus to do for you?”</span></div></li>
<li><div><b>Lay your hand on them gently.</b> <span>A hand on the shoulder is enough. In hospital, never touch drips, tubes or dressings.</span></div></li>
<li><div><b>Read one verse aloud, then ask plainly.</b> <span>Tell Jesus exactly what you want Him to do. Speak in His name.</span></div></li>
<li><div><b>Check, and pray again.</b> <span>Ask your child what has changed. If it is better but not gone, pray again. Jesus laid His hands on one blind man twice (Mark 8:22-25).</span></div></li>
<li><div><b>Give thanks, and keep seeing the doctor.</b> <span>If you believe your child has been healed, have it confirmed by the doctor before you change any medicine or treatment.</span></div></li>
</ol>`),
      band('', true, `<h2>If you have prayed and you are still waiting</h2>
<p>You are not to blame, and your child is not to blame. You are not forgotten. Never add guilt to sickness.</p>
<p>I will not pretend to have every answer. Neither did the apostles. Keep asking, and ask others to pray with you.</p>
${care}
<h3>More help</h3>
<ul class="more"><li><a href="/podcast/how-do-i-pray-for-my-child-when-i-am-frightened">Listen: How Do I Pray for My Child When I Am Frightened? (13 minutes; two of the voices are made with artificial intelligence)</a></li><li><a href="/healing-scriptures">Bible verses on healing to pray aloud</a></li><li><a href="/send">Ask friends to pray with you: words ready to send</a></li></ul>
${made}`),
    ],
  },
  {
    path: 'is-it-gods-will-to-heal-me', picture: 'is-it-gods-will.jpg',
    title: 'Is it God’s will to heal me? What Jesus said',
    description: 'A man with leprosy brought this question to Jesus. Read His answer, what God has said, and a short prayer for yourself. Free. Keep seeing your doctor.',
    h1: 'Is it God’s will to heal me?',
    kicker: 'If you are the one who is sick',
    lede: 'A man with leprosy brought this question to Jesus, and Jesus answered him: “I am willing.”',
    acts: [['#answer', 'Read His answer'], ['#pray', 'Pray for myself now']],
    body: [
      band('answer', false, `<p>You may have asked this in the night. You believe that God can heal. What you do not know is whether He will, for you. So do not take my word for it. Take His.</p>
<h2>What Jesus said</h2>
<p>A man with leprosy came to Him. He was sure that Jesus could. He was not sure that Jesus would.</p>
${v('Then a leper came to Jesus, begging on his knees: “If You are willing, You can make me clean.” Moved with compassion, Jesus reached out His hand and touched the man. “I am willing,” He said. “Be clean!”', 'Mark 1:40-41')}
<p>And He has not changed.</p>
${v('Jesus Christ is the same yesterday and today and forever.', 'Hebrews 13:8')}
<div class="stand"><p>Healing is not only what God does. It is who He is. And His answer to the sick is still, “I am willing.”</p></div>`),
      band('', true, `<h2>What God has said about Himself</h2>
<p>Read these aloud. They are His words.</p>
${v('For I am the LORD who heals you.', 'Exodus 15:26')}
${v('Bless the LORD, O my soul, and do not forget all His kind deeds: He who forgives all your iniquities and heals all your diseases.', 'Psalm 103:2-3')}`),
      band('pray', false, `<h2>Pray for yourself now</h2>
<p>Pray it slowly. You can stop and rest at any line.</p>
<div class="prayer" id="p-now">
<p>Father, I come to You just as I am, in the name of Jesus. You know what is wrong. You know what I am afraid of.</p>
<p>I know that You can heal me. Jesus, when a man asked if You were willing, You said, “I am willing.” You are the same yesterday and today and forever.</p>
<p>So I ask You plainly: heal me completely. Take away this pain. Give me rest tonight.</p>
<p>In the name of Jesus Christ of Nazareth, I speak to this sickness: go.</p>
<p>Thank You, Father, that You hear me. All the glory goes to Jesus. Amen.</p>
</div>
<p class="acts"><button type="button" class="btn cp" data-from="p-now">Copy this prayer</button>PRAYED <a class="btn line" href="/pray?utm_source=gods-will#me">Pray it step by step</a></p>
<p>Then see what has changed. If it is better but not gone, ask again. Have any change confirmed by your doctor before you change any medicine or treatment.</p>`),
      band('', true, `<h2>If you have prayed and you are still waiting</h2>
<p>You are not to blame, and you are not forgotten. I cannot tell you when or how. There are things we do not understand. Disappointment is real, but it is not a theology.</p>
<p>Keep asking, and ask others to pray with you. You were never meant to do this alone.</p>
${care}
<h3>More help</h3>
<ul class="more"><li><a href="/podcast/does-god-want-me-well">Listen: Does God Want Me Well? (two of the voices are made with artificial intelligence)</a></li><li><a href="/healing-scriptures">Bible verses on healing to pray aloud</a></li><li><a href="/send#with-me">Ask friends to pray with you: words ready to send</a></li></ul>
${made}`),
    ],
  },
];
