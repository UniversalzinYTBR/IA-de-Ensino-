window.NexData = window.NexData || {};
NexData.grammar = {
  en: {
    a1: [
      { id: "to-be", title: "Verbo “to be” (ser/estar)",
        intro: "O verbo to be significa “ser” ou “estar”. Ele muda conforme a pessoa.",
        table: [["Pessoa", "Afirmativa", "Negativa", "Pergunta"], ["I", "I am (I’m)", "I am not (I’m not)", "Am I…?"], ["you / we / they", "you are (you’re)", "aren’t", "Are you…?"], ["he / she / it", "he is (he’s)", "isn’t", "Is he…?"]],
        ex: [["I am Brazilian.", "Eu sou brasileiro(a)."], ["She is at home.", "Ela está em casa."], ["Are they students?", "Eles são estudantes?"]],
        tip: "Em inglês, o sujeito nunca some: diga sempre “It is cold”, nunca só “Is cold”.",
        quiz: [
          { q: "Complete:", s: "She ___ a teacher.", o: ["am", "is", "are"], a: 1, why: "She/he/it usam “is”: She is a teacher." },
          { q: "Complete:", s: "We ___ at school.", o: ["is", "am", "are"], a: 2, why: "We/you/they usam “are”." },
          { q: "Qual é a forma negativa correta?", s: "", o: ["I not am happy.", "I am not happy.", "I amn’t happy."], a: 1, why: "A negativa é “am not”: I am not happy." }
        ] },
      { id: "articles", title: "Artigos: a, an, the",
        intro: "“A” e “an” significam “um/uma” e só aparecem no singular. “The” significa “o/a/os/as”.",
        rules: [["A", "antes de som de consoante: a book, a university (som “iu”)."], ["An", "antes de som de vogal: an apple, an hour (o h é mudo)."], ["The", "quando já sabemos de qual coisa falamos: the sun, the book on the table."]],
        ex: [["I have a dog.", "Eu tenho um cachorro."], ["She eats an apple.", "Ela come uma maçã."], ["The dog is big.", "O cachorro é grande."]],
        tip: "O que importa é o SOM, não a letra: an umbrella, mas a European city.",
        quiz: [
          { q: "Complete:", s: "She has ___ orange.", o: ["a", "an", "the"], a: 1, why: "“Orange” começa com som de vogal: an orange." },
          { q: "Complete:", s: "He is ___ doctor.", o: ["an", "a", "—"], a: 1, why: "“Doctor” começa com som de consoante: a doctor." },
          { q: "Complete:", s: "I need ___ hour to finish.", o: ["a", "an", "the"], a: 1, why: "O “h” de hour é mudo: an hour." }
        ] },
      { id: "plural", title: "Singular e plural dos substantivos",
        intro: "Singular = um só. Plural = mais de um. A regra mais comum é acrescentar -s.",
        rules: [["+ s:", "book → books, car → cars."], ["+ es:", "terminados em s, x, z, ch, sh: bus → buses, box → boxes, watch → watches."], ["y → ies:", "consoante + y: city → cities, baby → babies. Vogal + y só leva -s: day → days."], ["Irregulares:", "man → men, woman → women, child → children, person → people, foot → feet, tooth → teeth, mouse → mice."]],
        table: [["Singular", "Plural"], ["a house", "houses"], ["a class", "classes"], ["a country", "countries"], ["a child", "children"]],
        tip: "Alguns nomes não mudam: sheep, fish, deer. E “water”, “milk”, “money” são incontáveis (sem plural).",
        quiz: [
          { q: "Qual é o plural de “city”?", s: "", o: ["citys", "cities", "cityes"], a: 1, why: "Consoante + y vira -ies: cities." },
          { q: "Qual é o plural de “child”?", s: "", o: ["childs", "childes", "children"], a: 2, why: "“Child” é irregular: children." },
          { q: "Qual é o plural de “watch”?", s: "", o: ["watchs", "watches", "watchies"], a: 1, why: "Terminados em -ch levam -es: watches." },
          { q: "Qual é o plural de “day”?", s: "", o: ["days", "daies", "dayes"], a: 0, why: "Vogal + y só recebe -s: days." }
        ] },
      { id: "pronouns", title: "Pronomes e possessivos",
        intro: "Os pronomes sujeito vêm antes do verbo. Os possessivos vêm antes do substantivo.",
        table: [["Sujeito", "Possessivo", "Português"], ["I", "my", "eu / meu"], ["you", "your", "você / seu"], ["he", "his", "ele / dele"], ["she", "her", "ela / dela"], ["it", "its", "isto / dele(a)"], ["we", "our", "nós / nosso"], ["they", "their", "eles / deles"]],
        ex: [["He loves his mother.", "Ele ama a mãe dele."], ["They sell their car.", "Eles vendem o carro deles."]],
        tip: "O possessivo concorda com o DONO, não com a coisa: his book (livro dele), her book (livro dela).",
        quiz: [
          { q: "Complete:", s: "Maria is ___ sister.", o: ["my", "I", "me"], a: 0, why: "Antes do substantivo usamos o possessivo: my sister." },
          { q: "Complete:", s: "Tom and Ana love ___ house.", o: ["their", "they", "his"], a: 0, why: "Dono = Tom e Ana (plural): their house." },
          { q: "Complete:", s: "___ is my brother. He is tall.", o: ["She", "He", "It"], a: 1, why: "Irmão = masculino, então “he”." }
        ] },
      { id: "present-simple", title: "Present simple (presente simples)",
        intro: "Usamos para rotinas, hábitos e fatos. Com he/she/it o verbo ganha -s.",
        rules: [["Afirmativa:", "I work. / She works."], ["Negativa:", "do not (don’t) para I/you/we/they; does not (doesn’t) para he/she/it. O verbo fica sem -s: She doesn’t work."], ["Pergunta:", "Do you work? / Does he work?"], ["Ortografia:", "go → goes, watch → watches, study → studies, have → has."]],
        ex: [["I play football on Sundays.", "Eu jogo futebol aos domingos."], ["She doesn’t like coffee.", "Ela não gosta de café."], ["Does he live here?", "Ele mora aqui?"]],
        tip: "Depois de does/doesn’t o -s vai embora: Does she LIKE…? (nunca “likes”).",
        quiz: [
          { q: "Complete:", s: "He ___ to school by bus.", o: ["go", "goes", "going"], a: 1, why: "Com he/she/it: goes." },
          { q: "Complete:", s: "She doesn’t ___ tea.", o: ["likes", "like", "liking"], a: 1, why: "Depois de doesn’t o verbo fica sem -s: like." },
          { q: "Complete:", s: "___ you speak English?", o: ["Does", "Do", "Are"], a: 1, why: "Com you usamos Do: Do you speak English?" }
        ] },
      { id: "have-got", title: "Have got (jeito britânico de dizer “ter”)",
        intro: "No inglês britânico, “have got” é muito comum para posse, família e descrições.",
        table: [["", "Afirmativa", "Negativa", "Pergunta"], ["I / you / we / they", "have got (’ve got)", "haven’t got", "Have you got…?"], ["he / she / it", "has got (’s got)", "hasn’t got", "Has she got…?"]],
        ex: [["I’ve got two brothers.", "Eu tenho dois irmãos."], ["She hasn’t got a car.", "Ela não tem carro."], ["Have you got a pen?", "Você tem uma caneta?"]],
        tip: "Em ações (have breakfast, have a shower) usa-se só “have”, nunca “have got”.",
        quiz: [
          { q: "Complete:", s: "He ___ got a bike.", o: ["have", "has", "is"], a: 1, why: "Com he/she/it: has got." },
          { q: "Qual é a pergunta britânica correta?", s: "", o: ["Have you got a sister?", "You have got a sister?", "Do you got a sister?"], a: 0, why: "Pergunta: Have + sujeito + got." },
          { q: "Complete:", s: "We ___ got any milk.", o: ["hasn’t", "haven’t", "don’t"], a: 1, why: "We usa have: haven’t got." }
        ] },
      { id: "this-there", title: "This/that/these/those e there is/are",
        intro: "This/these = perto. That/those = longe. “There is/are” indica que algo existe.",
        table: [["", "Singular", "Plural"], ["perto", "this", "these"], ["longe", "that", "those"]],
        rules: [["There is", "+ singular: There is a cat in the garden."], ["There are", "+ plural: There are two chairs."], ["Negativa:", "There isn’t / There aren’t. Pergunta: Is there…? / Are there…?"]],
        tip: "Com incontáveis use “is”: There is some water.",
        quiz: [
          { q: "Complete (coisas perto, plural):", s: "___ shoes are new.", o: ["This", "These", "Those"], a: 1, why: "Plural e perto: these." },
          { q: "Complete:", s: "There ___ three books on the table.", o: ["is", "are", "be"], a: 1, why: "Plural pede “are”." },
          { q: "Complete (coisa longe, singular):", s: "___ house is big.", o: ["That", "Those", "These"], a: 0, why: "Singular e longe: that." }
        ] },
      { id: "can-prepositions", title: "Can e preposições de lugar",
        intro: "“Can” indica habilidade ou permissão e não muda com a pessoa. Depois dele o verbo fica no infinitivo sem “to”.",
        rules: [["Can:", "I can swim. / She can’t drive. / Can you help me?"], ["in", "dentro de: in the box, in London."], ["on", "sobre/em cima: on the table."], ["at", "em um ponto: at school, at 7 o’clock."], ["under / next to / between", "embaixo / ao lado de / entre."]],
        ex: [["He can speak Spanish.", "Ele sabe falar espanhol."], ["The keys are on the table.", "As chaves estão em cima da mesa."]],
        tip: "Nunca diga “she cans” nem “can to swim”.",
        quiz: [
          { q: "Complete:", s: "She can ___ very well.", o: ["sings", "to sing", "sing"], a: 2, why: "Depois de can: verbo base, sem -s e sem to." },
          { q: "Complete:", s: "The book is ___ the table.", o: ["on", "at", "in"], a: 0, why: "Em cima da mesa: on the table." },
          { q: "Complete:", s: "I’m ___ school.", o: ["on", "at", "under"], a: 1, why: "Local de atividade: at school." }
        ] }
    ],
    a2: [
      { id: "present-continuous", title: "Present continuous (estar fazendo)",
        intro: "Mostra o que está acontecendo agora ou algo temporário: to be + verbo com -ing.",
        rules: [["Forma:", "I am working. / She is reading. / They are playing."], ["Ortografia:", "run → running, make → making, lie → lying."], ["Negativa/pergunta:", "He isn’t sleeping. / Are you listening?"]],
        ex: [["I’m studying English now.", "Estou estudando inglês agora."], ["It isn’t raining.", "Não está chovendo."]],
        tip: "Verbos de estado (know, love, want) normalmente ficam no present simple: I know, não “I’m knowing”.",
        quiz: [
          { q: "Complete:", s: "She ___ a book now.", o: ["reads", "is reading", "read"], a: 1, why: "Ação em andamento agora: is reading." },
          { q: "Qual está correto?", s: "", o: ["He is runing.", "He is running.", "He is run."], a: 1, why: "Dobra-se o n: running." },
          { q: "Complete:", s: "___ they watching TV?", o: ["Do", "Are", "Is"], a: 1, why: "Com they: Are they watching…?" }
        ] },
      { id: "past-simple", title: "Past simple (passado simples)",
        intro: "Fala de ações terminadas no passado. Regulares: + ed. Irregulares: formas próprias.",
        rules: [["Regulares:", "work → worked, play → played, study → studied, stop → stopped."], ["Irregulares:", "go → went, have → had, see → saw, buy → bought, eat → ate, be → was/were."], ["Negativa/pergunta:", "did not (didn’t) + verbo base: I didn’t go. / Did you go?"]],
        ex: [["I went to London last year.", "Fui a Londres no ano passado."], ["She didn’t call me.", "Ela não me ligou."]],
        tip: "Depois de did/didn’t o verbo volta ao base: Did she GO? (nunca “went”).",
        quiz: [
          { q: "Passado de “go”:", s: "Yesterday I ___ to the park.", o: ["goed", "went", "gone"], a: 1, why: "“Go” é irregular: went." },
          { q: "Complete:", s: "She didn’t ___ the film.", o: ["liked", "like", "likes"], a: 1, why: "Depois de didn’t: verbo base." },
          { q: "Passado de “study”:", s: "He ___ hard last night.", o: ["studied", "studyed", "studed"], a: 0, why: "Consoante + y vira -ied." }
        ] },
      { id: "comparatives", title: "Comparativos e superlativos",
        intro: "Comparamos duas coisas com o comparativo e três ou mais com o superlativo.",
        rules: [["Curtos:", "tall → taller → the tallest; big → bigger → the biggest."], ["Terminados em y:", "happy → happier → the happiest."], ["Longos:", "more/the most: expensive → more expensive → the most expensive."], ["Irregulares:", "good → better → the best; bad → worse → the worst."]],
        ex: [["My bag is cheaper than yours.", "Minha bolsa é mais barata que a sua."], ["This is the most interesting book.", "Este é o livro mais interessante."]],
        tip: "Use “than” depois do comparativo e “the” antes do superlativo.",
        quiz: [
          { q: "Complete:", s: "Her house is ___ than mine.", o: ["bigger", "more big", "biggest"], a: 0, why: "Adjetivo curto: big → bigger." },
          { q: "Complete:", s: "It is the ___ film of the year.", o: ["most good", "better", "best"], a: 2, why: "good → better → the best." },
          { q: "Complete:", s: "This exercise is ___ than that one.", o: ["more difficult", "difficulter", "most difficult"], a: 0, why: "Adjetivo longo: more difficult than." }
        ] },
      { id: "future", title: "Futuro: going to e will",
        intro: "“Be going to” expressa planos e previsões com base no que vemos. “Will” expressa decisões na hora e promessas.",
        rules: [["Going to:", "I’m going to visit my aunt on Sunday."], ["Will:", "I’ll help you. (decisão agora) / I will call you. (promessa)"], ["Negativa:", "I’m not going to go. / I won’t go."]],
        ex: [["Look at the clouds! It’s going to rain.", "Olhe as nuvens! Vai chover."], ["I’ll open the window.", "Eu abro a janela."]],
        tip: "Depois de will o verbo fica no base e will não muda: she will go.",
        quiz: [
          { q: "Plano já decidido:", s: "We ___ travel to Wales in July.", o: ["are going to", "is going to", "will to"], a: 0, why: "We usa are: are going to travel." },
          { q: "Complete:", s: "She ___ come to the party. (promessa)", o: ["will", "wills", "going"], a: 0, why: "Will não leva -s." },
          { q: "Qual é a forma negativa curta de will?", s: "", o: ["willn’t", "won’t", "don’t will"], a: 1, why: "Will not = won’t." }
        ] },
      { id: "quantity", title: "Much, many, some, any",
        intro: "Escolhemos a palavra de acordo com o tipo de substantivo: contável (many) ou incontável (much).",
        table: [["", "Contável (plural)", "Incontável"], ["Perguntas/negativas", "many", "much"], ["Afirmativas", "some / a lot of", "some / a lot of"], ["Perguntas/negativas", "any", "any"]],
        ex: [["How many books have you got?", "Quantos livros você tem?"], ["There isn’t much milk.", "Não há muito leite."], ["I’ve got some friends.", "Tenho alguns amigos."]],
        tip: "Em ofertas e pedidos usamos some: Would you like some tea?",
        quiz: [
          { q: "Complete:", s: "How ___ water do you drink?", o: ["many", "much", "any"], a: 1, why: "Water é incontável: much." },
          { q: "Complete:", s: "There aren’t ___ apples.", o: ["some", "any", "much"], a: 1, why: "Negativa com plural: any." },
          { q: "Complete:", s: "How ___ children are there?", o: ["much", "many", "some"], a: 1, why: "Children é contável: many." }
        ] },
      { id: "modals", title: "Must, should e have to",
        intro: "Servem para obrigação e conselho. “Must” e “should” são seguidos do verbo base.",
        rules: [["Must:", "obrigação forte: You must wear a seatbelt."], ["Mustn’t:", "proibição: You mustn’t smoke here."], ["Should:", "conselho: You should sleep more."], ["Have to:", "obrigação externa: I have to work on Saturday. / She has to go."], ["Don’t have to:", "não é necessário: You don’t have to come."]],
        tip: "“Mustn’t” = proibido. “Don’t have to” = não precisa.",
        quiz: [
          { q: "Conselho:", s: "You ___ see a doctor.", o: ["should", "shoulds", "should to"], a: 0, why: "Should + verbo base." },
          { q: "Complete:", s: "She ___ to wear a uniform at work.", o: ["have", "has", "must"], a: 1, why: "She usa has to." },
          { q: "Complete (proibido):", s: "You ___ park here.", o: ["don’t have to", "mustn’t", "shouldn’t to"], a: 1, why: "Proibição forte: mustn’t." }
        ] }
    ]
  },
  es: {
    a1: [
      { id: "ser-estar", title: "Ser e estar",
        intro: "Em espanhol há dois verbos para “ser/estar”. Ser = identidade e características. Estar = lugar e estado.",
        table: [["Pessoa", "ser", "estar"], ["yo", "soy", "estoy"], ["tú", "eres", "estás"], ["él / ella / usted", "es", "está"], ["nosotros", "somos", "estamos"], ["vosotros", "sois", "estáis"], ["ellos / ustedes", "son", "están"]],
        ex: [["Soy brasileño.", "Sou brasileiro."], ["Estoy cansada.", "Estou cansada."], ["El libro está en la mesa.", "O livro está na mesa."]],
        tip: "Ser: profissão, origem, hora. Estar: localização, humor, ações em andamento.",
        quiz: [
          { q: "Complete:", s: "Ella ___ médica.", o: ["es", "está", "son"], a: 0, why: "Profissão usa ser: ella es médica." },
          { q: "Complete:", s: "Nosotros ___ en casa.", o: ["somos", "estamos", "estáis"], a: 1, why: "Lugar usa estar: estamos." },
          { q: "Complete:", s: "Yo ___ muy contento hoy.", o: ["soy", "estoy", "es"], a: 1, why: "Estado de ânimo passageiro: estoy." }
        ] },
      { id: "articulos", title: "Artigos e gênero",
        intro: "Todo substantivo espanhol é masculino ou feminino. O artigo concorda em gênero e número.",
        table: [["", "Masculino", "Feminino"], ["o / a (singular)", "el", "la"], ["os / as (plural)", "los", "las"], ["um / uma", "un", "una"], ["uns / umas", "unos", "unas"]],
        rules: [["Regra comum:", "-o é masculino (el libro) e -a é feminino (la casa)."], ["Exceções:", "el día, el mapa (masc.), la mano (fem.)."], ["Palavras fem. com “a” tônica:", "el agua, el águila (mas: las aguas)."]],
        tip: "Aprenda cada palavra com o artigo: el problema, la mesa.",
        quiz: [
          { q: "Complete:", s: "___ casa es grande.", o: ["El", "La", "Los"], a: 1, why: "Casa é feminino singular: la casa." },
          { q: "Complete:", s: "Tengo ___ libro.", o: ["una", "un", "unas"], a: 1, why: "Libro é masculino: un libro." },
          { q: "Qual está correto?", s: "", o: ["la día", "el día", "los día"], a: 1, why: "Día é masculino: el día." }
        ] },
      { id: "plural", title: "Singular e plural",
        intro: "Para formar o plural, o final da palavra decide.",
        rules: [["Vogal:", "+ s: libro → libros, casa → casas."], ["Consoante:", "+ es: ciudad → ciudades, papel → papeles."], ["-z:", "z → ces: lápiz → lápices."], ["-ción/-sión:", "perde o acento: canción → canciones."], ["Terminadas em -s:", "se a última sílaba não é tônica não muda: el lunes → los lunes."]],
        table: [["Singular", "Plural"], ["el libro", "los libros"], ["la ciudad", "las ciudades"], ["el lápiz", "los lápices"], ["la canción", "las canciones"]],
        tip: "O artigo também vai para o plural: el amigo → los amigos.",
        quiz: [
          { q: "Plural de “la ciudad”:", s: "", o: ["las ciudads", "las ciudades", "las ciudaes"], a: 1, why: "Termina em consoante: + es." },
          { q: "Plural de “el lápiz”:", s: "", o: ["los lápizes", "los lápices", "los lápiz"], a: 1, why: "z vira c antes de es: lápices." },
          { q: "Plural de “la canción”:", s: "", o: ["las canciónes", "las canciones", "las cancións"], a: 1, why: "Perde o acento: canciones." }
        ] },
      { id: "presente", title: "Presente regular (-ar, -er, -ir)",
        intro: "Tire o -ar/-er/-ir do infinitivo e coloque a terminação da pessoa.",
        table: [["", "hablar", "comer", "vivir"], ["yo", "hablo", "como", "vivo"], ["tú", "hablas", "comes", "vives"], ["él/ella", "habla", "come", "vive"], ["nosotros", "hablamos", "comemos", "vivimos"], ["vosotros", "habláis", "coméis", "vivís"], ["ellos", "hablan", "comen", "viven"]],
        ex: [["Yo hablo español.", "Eu falo espanhol."], ["Ellos comen pan.", "Eles comem pão."]],
        tip: "O pronome sujeito pode sumir: “hablo español” já indica “eu”.",
        quiz: [
          { q: "Complete:", s: "Tú ___ en Madrid. (vivir)", o: ["vivo", "vives", "vive"], a: 1, why: "Tú: -es/-as. Vives." },
          { q: "Complete:", s: "Nosotros ___ café. (beber)", o: ["bebemos", "beben", "bebo"], a: 0, why: "Nosotros: -emos." },
          { q: "Complete:", s: "Ella ___ mucho. (hablar)", o: ["hablas", "habla", "hablamos"], a: 1, why: "Ella: habla." }
        ] },
      { id: "tener-hay", title: "Tener e hay",
        intro: "“Tener” = ter. “Hay” = há / existe(m), igual para singular e plural.",
        table: [["Pessoa", "tener"], ["yo", "tengo"], ["tú", "tienes"], ["él / ella", "tiene"], ["nosotros", "tenemos"], ["vosotros", "tenéis"], ["ellos", "tienen"]],
        ex: [["Tengo dos hermanos.", "Tenho dois irmãos."], ["Hay un libro en la mesa.", "Há um livro na mesa."], ["Hay tres sillas.", "Há três cadeiras."]],
        tip: "Tener também serve para idade: Tengo 20 años.",
        quiz: [
          { q: "Complete:", s: "Ella ___ un perro.", o: ["tengo", "tiene", "tienes"], a: 1, why: "Ella: tiene." },
          { q: "Complete:", s: "___ muchos libros aquí.", o: ["Hay", "Tienen", "Son"], a: 0, why: "“Hay” indica existência." },
          { q: "Como se diz “Eu tenho 20 anos”?", s: "", o: ["Soy 20 años.", "Tengo 20 años.", "Estoy 20 años."], a: 1, why: "A idade se expressa com tener." }
        ] },
      { id: "posesivos", title: "Possessivos e demonstrativos",
        intro: "Os possessivos concordam com a coisa possuída (número, e gênero para nuestro/vuestro).",
        table: [["Dono", "1 coisa", "2+ coisas"], ["mi (meu)", "mi libro", "mis libros"], ["tu (seu)", "tu casa", "tus casas"], ["su (dele/dela)", "su coche", "sus coches"], ["nuestro", "nuestro/a", "nuestros/as"]],
        rules: [["Demonstrativos:", "este/esta (perto), ese/esa (médio), aquel/aquella (longe); plurais: estos/estas, esos/esas, aquellos/aquellas."]],
        tip: "“Su” serve para ele, ela, você e eles: o contexto esclarece.",
        quiz: [
          { q: "Complete:", s: "Estos son ___ amigos. (meus)", o: ["mi", "mis", "mío"], a: 1, why: "Amigos é plural: mis." },
          { q: "Complete:", s: "___ casa es bonita. (esta)", o: ["Este", "Esta", "Estos"], a: 1, why: "Casa é feminino: esta casa." },
          { q: "Complete:", s: "Nuestra ___ es grande. (casa)", o: ["casa", "casas", "casos"], a: 0, why: "Nuestra concorda com casa (fem. sing.)." }
        ] },
      { id: "gustar", title: "Gustar (gostar)",
        intro: "Em espanhol, “gusta” concorda com a COISA de que se gosta, não com quem gosta.",
        table: [["Pessoa", "Pronome", "Exemplo"], ["yo", "me", "Me gusta el café."], ["tú", "te", "Te gustan los gatos."], ["él/ella", "le", "Le gusta leer."], ["nosotros", "nos", "Nos gusta la playa."], ["vosotros", "os", "Os gusta el cine."], ["ellos", "les", "Les gustan las fiestas."]],
        rules: [["Regra:", "gusta + singular ou infinitivo; gustan + plural."]],
        tip: "Literalmente: “o café me agrada”.",
        quiz: [
          { q: "Complete:", s: "Me ___ los libros.", o: ["gusta", "gustan", "gusto"], a: 1, why: "Libros é plural: gustan." },
          { q: "Complete:", s: "A ella ___ gusta bailar.", o: ["me", "le", "les"], a: 1, why: "Para ela: le gusta." },
          { q: "Complete:", s: "Nos ___ la playa.", o: ["gusta", "gustan", "gustamos"], a: 0, why: "La playa é singular: gusta." }
        ] },
      { id: "ir-preguntas", title: "Ir e palavras interrogativas",
        intro: "“Ir” é irregular. Para perguntar use as palavras interrogativas, sempre com acento e ¿ ?.",
        table: [["Pessoa", "ir"], ["yo", "voy"], ["tú", "vas"], ["él/ella", "va"], ["nosotros", "vamos"], ["vosotros", "vais"], ["ellos", "van"]],
        rules: [["Interrogativas:", "¿qué? (o quê), ¿quién? (quem), ¿dónde? (onde), ¿cuándo? (quando), ¿cómo? (como), ¿cuánto? (quanto), ¿por qué? (por quê)."], ["Ir + a:", "Voy a la escuela. Vamos al cine (a + el = al)."]],
        tip: "A pergunta tem ¿ no começo e ? no fim.",
        quiz: [
          { q: "Complete:", s: "Yo ___ a la escuela.", o: ["voy", "va", "vamos"], a: 0, why: "Yo voy." },
          { q: "Complete:", s: "¿___ vives? — En Lisboa.", o: ["Cuándo", "Dónde", "Quién"], a: 1, why: "A resposta indica lugar: dónde." },
          { q: "Complete:", s: "Vamos ___ cine. (a + el)", o: ["al", "a el", "del"], a: 0, why: "A + el se contraem em al." }
        ] }
    ],
    a2: [
      { id: "preterito-perfecto", title: "Pretérito perfecto (he comido)",
        intro: "Forma-se com haber (he, has, ha, hemos, habéis, han) + particípio. Fala de experiências e do período que ainda não acabou (hoy, esta semana).",
        rules: [["Particípio:", "-ar → -ado (hablado); -er/-ir → -ido (comido, vivido)."], ["Irregulares:", "hecho (hacer), dicho (decir), visto (ver), escrito (escribir), puesto (poner), vuelto (volver)."]],
        ex: [["Hoy he comido pasta.", "Hoje comi massa."], ["¿Has visto esta película?", "Você já viu este filme?"]],
        tip: "Haber e o particípio nunca se separam: no he visto (não “he no visto”).",
        quiz: [
          { q: "Complete:", s: "Hoy yo ___ trabajado mucho.", o: ["he", "ha", "has"], a: 0, why: "Yo he." },
          { q: "Particípio de “hacer”:", s: "", o: ["hacido", "hecho", "hacedo"], a: 1, why: "Hacer → hecho." },
          { q: "Complete:", s: "Ellos ya ___ comido.", o: ["han", "ha", "hemos"], a: 0, why: "Ellos han." }
        ] },
      { id: "indefinido", title: "Pretérito indefinido (comí, hablé)",
        intro: "Usado para ações concluídas em um momento passado (ayer, el año pasado).",
        table: [["", "hablar", "comer/vivir"], ["yo", "hablé", "comí / viví"], ["tú", "hablaste", "comiste / viviste"], ["él/ella", "habló", "comió / vivió"], ["nosotros", "hablamos", "comimos / vivimos"], ["vosotros", "hablasteis", "comisteis / vivisteis"], ["ellos", "hablaron", "comieron / vivieron"]],
        rules: [["Irregulares comuns:", "ir/ser → fui, fuiste, fue, fuimos, fuisteis, fueron; hacer → hice, hizo; tener → tuve."]],
        ex: [["Ayer comí paella.", "Ontem comi paella."], ["Fuimos al cine.", "Fomos ao cinema."]],
        tip: "“Hablamos” é igual no presente e no indefinido: o contexto diz qual é.",
        quiz: [
          { q: "Complete:", s: "Ayer yo ___ una carta. (escribir)", o: ["escribí", "escribo", "escribió"], a: 0, why: "Yo + indefinido: escribí." },
          { q: "Complete:", s: "Ellos ___ al parque. (ir)", o: ["fueron", "fue", "van"], a: 0, why: "Ir no indefinido: fueron." },
          { q: "Complete:", s: "Ella ___ español. (hablar)", o: ["hablaste", "habló", "hablé"], a: 1, why: "Ella habló." }
        ] },
      { id: "reflexivos", title: "Verbos reflexivos",
        intro: "A ação recai sobre quem a pratica. O pronome vem antes do verbo conjugado.",
        table: [["Pessoa", "levantarse"], ["yo", "me levanto"], ["tú", "te levantas"], ["él/ella", "se levanta"], ["nosotros", "nos levantamos"], ["vosotros", "os levantáis"], ["ellos", "se levantan"]],
        ex: [["Me despierto a las siete.", "Eu acordo às sete."], ["Quiero ducharme.", "Quero tomar banho."]],
        tip: "Com infinitivo, o pronome pode ir colado ao final: quiero ducharme / me quiero duchar.",
        quiz: [
          { q: "Complete:", s: "Yo ___ levanto temprano.", o: ["me", "te", "se"], a: 0, why: "Yo pede me." },
          { q: "Complete:", s: "Ella ___ ducha por la mañana.", o: ["se", "me", "nos"], a: 0, why: "Ella pede se." },
          { q: "Complete:", s: "Nosotros ___ acostamos tarde.", o: ["nos", "os", "se"], a: 0, why: "Nosotros pede nos." }
        ] },
      { id: "comparativos", title: "Comparativos",
        intro: "Comparamos com más… que, menos… que e tan… como.",
        rules: [["Superioridade:", "más + adjetivo + que: Ana es más alta que Luis."], ["Inferioridade:", "menos + adjetivo + que."], ["Igualdade:", "tan + adjetivo + como: Soy tan alto como tú."], ["Irregulares:", "mejor (melhor), peor (pior), mayor (mais velho), menor (mais novo)."]],
        tip: "Não diga “más bueno”: use mejor.",
        quiz: [
          { q: "Complete:", s: "Este libro es ___ interesante que ese.", o: ["más", "mejor", "tan"], a: 0, why: "Más + adjetivo + que." },
          { q: "Complete:", s: "Mi coche es ___ que el tuyo. (melhor)", o: ["más bueno", "mejor", "buenísimo"], a: 1, why: "Bueno → mejor." },
          { q: "Complete:", s: "Ella es tan alta ___ su hermana.", o: ["que", "como", "de"], a: 1, why: "Igualdade: tan… como." }
        ] },
      { id: "ir-a", title: "Futuro próximo: ir a + infinitivo",
        intro: "Para planos próximos usamos ir (conjugado) + a + verbo no infinitivo.",
        ex: [["Voy a estudiar esta noche.", "Vou estudar esta noite."], ["¿Vas a venir?", "Você vai vir?"], ["Vamos a comer pizza.", "Vamos comer pizza."]],
        rules: [["Estrutura:", "voy / vas / va / vamos / vais / van + a + infinitivo."]],
        tip: "Não esqueça o “a”: voy a comer, não “voy comer”.",
        quiz: [
          { q: "Complete:", s: "Mañana ___ a viajar.", o: ["voy", "vas", "va"], a: 0, why: "Yo voy a viajar." },
          { q: "Complete:", s: "Ellos van a ___ un coche.", o: ["comprar", "compran", "compré"], a: 0, why: "Depois de “ir a” vem o infinitivo." },
          { q: "Qual está correto?", s: "", o: ["Voy estudiar.", "Voy a estudiar.", "Voy de estudiar."], a: 1, why: "A estrutura exige “a”." }
        ] },
      { id: "por-para", title: "Por e para",
        intro: "Os dois podem virar “por/para” em português, mas têm usos diferentes.",
        rules: [["Para:", "finalidade, destino, prazo: Estudio para aprender. Voy para Madrid. Es para ti."], ["Por:", "causa, meio, duração, troca: Gracias por tu ayuda. Hablo por teléfono. Paseo por el parque."]],
        ex: [["Este regalo es para mi madre.", "Este presente é para minha mãe."], ["Pago diez euros por el libro.", "Pago dez euros pelo livro."]],
        tip: "Para = objetivo. Por = motivo.",
        quiz: [
          { q: "Complete:", s: "Este café es ___ ti.", o: ["por", "para", "de"], a: 1, why: "Destinatário: para." },
          { q: "Complete:", s: "Gracias ___ todo.", o: ["por", "para", "con"], a: 0, why: "Agradecer pela causa: por." },
          { q: "Complete:", s: "Estudio ___ ser médico.", o: ["por", "para", "a"], a: 1, why: "Finalidade: para." }
        ] }
    ]
  }
};
