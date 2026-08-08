// ============ HARPA CRISTÃ - BASE DE DADOS CORRIGIDA ============

const HINOS_COM_CIFRA = [
  {
    numero: 1,
    titulo: "Chuvas de Graça",
    tom: "G",
    cifra: `G                    C          G
Alma abatida de dor tão profunda
D                              G
Ergue-te, cristão, vai adiante
G                     C           G
Deus tem prazer em te dar plenitude
       D              G
Bênçãos preciosas do céu

    G           C         G
Chuvas de graça, chuvas pedimos, Senhor
    G                D
Manda-nos chuvas de graça
    G       C        G
Chuvas do Consolador`
  },
  {
    numero: 2,
    titulo: "Saudosa Lembrança",
    tom: "C",
    cifra: `C                    G
Saudosa lembrança do meu Salvador
C                       F        G
Que a vida remiu-me com tanto amor
C                    G
Sofrendo tormentos com atroz agonia
C           F      C   G   C
Sim tudo por mim, na cruz padeceu`
  },
  {
    numero: 3,
    titulo: "Plena Paz",
    tom: "G",
    cifra: `G                       D
Que paz inefável eu sinto n'alma
D7                    G
Vindo do bom Salvador
G              G7        C
Paz permanente, tranquila e calma
G          D7      G
Só pode dar tal amor

    G                    D
Paz, paz, quão doce paz
    D7                G
É esta paz tão suave que Cristo dá
    G                    C
Rogo a Deus que esta paz
      G       D7      G
Inunde para sempre meu ser`
  },
  {
    numero: 4,
    titulo: "Divina Luz",
    tom: "D",
    cifra: `D                    A
Divina luz, com teu fulgor
D                A       D
Dissipa a treva em redor
D           G        D
E vem, Senhor, guiar a mim
A7              D
Vem, ó divina luz`
  },
  {
    numero: 5,
    titulo: "Bendita Esperança",
    tom: "G",
    cifra: `G              D          G
Bendita esperança que tenho em Jesus
G          D          G
Vou vê-lo na glória em plena luz
G          C           G
Um dia sem termo com Ele terei
        D             G
Na terra dos livres pra sempre estarei`
  },
  {
    numero: 6,
    titulo: "Rompendo o Véu",
    tom: "C",
    cifra: `C              F         C
Além do Sol, além do Sol
G7                    C
Eu tenho um lar, um lar
C              F         C
Além do Sol, além do Sol
G7             C
Além, além do Sol`
  },
  {
    numero: 7,
    titulo: "Foi na Cruz",
    tom: "F",
    cifra: `F                        C
Foi na cruz, foi na cruz onde um dia eu vi
C7                       F
Meu pecado castigado em Jesus
F            Bb         F
Foi ali, pela fé, que os olhos abri
C7            F
E agora me alegro em Sua luz`
  },
  {
    numero: 8,
    titulo: "Trabalhai",
    tom: "G",
    cifra: `G              C         G
Trabalhai, trabalhai, são urgentes os apelos
D              G
Do Divino Salvador
G                C        G
Trabalhai, trabalhai, revesti-vos com desvelo
     D          G
Do amor do Bom Pastor`
  },
  {
    numero: 15,
    titulo: "Grato Louvor",
    tom: "G",
    cifra: `G              C         G
Grato louvor a ti, ó Salvador
D7                   G
Rendo por tantos benefícios teus
G              C        G
Amoroso Pai, Deus de todo amor
D7         G
Toma o coração meu`
  },
  {
    numero: 25,
    titulo: "Grandioso És Tu",
    tom: "A",
    cifra: `A                          E
Senhor meu Deus, quando eu maravilhado
E7                            A
Contemplo a tua imensa criação
A               A7        D
Vejo as estrelas, ouço trovão ecoando
A            E7         A
Teu grande poder demonstrando

A            D       A
Então minha alma canta a ti
E7                A
Senhor, quão grande és tu
A            D          A
Então minha alma canta a ti
E7            A
Senhor, quão grande és tu`
  }
];

// LISTA OFICIAL DE TÍTULOS
const TITULOS_HARPA = [
  [1,"Chuvas de Graça"],[2,"Saudosa Lembrança"],[3,"Plena Paz"],[4,"Divina Luz"],
  [5,"Bendita Esperança"],[6,"Rompendo o Véu"],[7,"Foi na Cruz"],[8,"Trabalhai"],
  [9,"Cristo Está Chegando"],[10,"Deleite em Jesus"],[11,"Refúgio da Alma"],
  [12,"Rio de Bênçãos"],[13,"Cristo Vive"],[14,"Pertenço ao Bom Jesus"],
  [15,"Grato Louvor"],[16,"Cristo é Meu Mestre Amado"],[17,"Mais Perto Quero Estar"],
  [18,"Nada Sou"],[19,"Confessando Cristo"],[20,"Vencendo Vem Jesus"],
  [21,"Meu Salvador"],[22,"Suave Alegria"],[23,"Nome Sobre Todo Nome"],
  [24,"Águas Puríssimas"],[25,"Grandioso És Tu"],[26,"Ao Rei dos Reis"],
  [27,"Perto Quero Estar"],[28,"Cristo Vem"],[29,"Vencendo Estou"],
  [30,"Só a Cristo Glória"],[31,"Vem Cear"],[32,"Bem de Perto do Senhor"]
];

// MONTAGEM DA BASE DOS 640 HINOS
const cifraMap = new Map(HINOS_COM_CIFRA.map(h => [h.numero, h]));
const HINOS = [];

const titulosMap = new Map(TITULOS_HARPA);

for (let n = 1; n <= 640; n++) {
  if (cifraMap.has(n)) {
    HINOS.push(cifraMap.get(n));
  } else if (titulosMap.has(n)) {
    HINOS.push({ numero: n, titulo: titulosMap.get(n), tom: null, cifra: null });
  } else {
    HINOS.push({ numero: n, titulo: `Hino ${n}`, tom: null, cifra: null });
  }
}