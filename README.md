# ✦ Stellifer

> **Seu diário pessoal para guardar as histórias que fizeram parte da sua jornada.**

[🌐 Acessar o Stellifer](https://rademakerlarissa-web.github.io/Stellifer2.0/) • [💻 Ver o código-fonte](https://github.com/rademakerlarissa-web/Stellifer2.0)


O **Stellifer** é uma aplicação web desenvolvida para funcionar como um diário pessoal de obras audiovisuais e literárias.

A proposta é permitir que cada usuário registre e organize histórias que já conheceu, está conhecendo ou ainda deseja conhecer, podendo atribuir avaliações, registrar anotações, guardar citações, marcar favoritos e acompanhar sua própria evolução através de estatísticas e conquistas.

Mais do que um catálogo, o Stellifer foi pensado como um espaço pessoal para guardar memórias relacionadas às histórias que fizeram parte da vida de cada usuário. ✦


---

## ✨ Conheça o Stellifer

O Stellifer possui uma interface inspirada na ideia de um diário pessoal, combinando elementos delicados, ilustrações, estrelas e uma identidade visual inspirada em fantasia e aconchego.

### 📖 Meu Diário

A página principal do diário permite visualizar todas as obras registradas e organizá-las de acordo com seu estado:

- Todas
- Em andamento
- Concluídas
- Abandonadas
- Favoritas

Também é possível pesquisar obras pelo título ou autor e filtrar os resultados por tipo.

![Meu Diário](docs/screenshots/diario.png)


### 🎬 Página da obra

Cada obra possui uma página própria com informações detalhadas, incluindo:

- título;
- tipo da obra;
- gêneros;
- sinopse;
- avaliação;
- status;
- data de conclusão;
- indicação de favorita;
- imagens;
- links de vídeos do YouTube;
- citações;
- anotações.

Os vídeos adicionados por link também aparecem em um carrossel na página inicial, entre as estatísticas e a seção “Continuando...”. O Stellifer armazena apenas o identificador do vídeo; a reprodução é feita pelo YouTube e depende de conexão com a internet. Arquivos MP4/WebM salvos em versões anteriores continuam sendo exibidos.

![Página da obra](docs/screenshots/obra.png)


### 🖼️ Carrossel de imagens e citações

As imagens guardadas nas obras aparecem no carrossel da página inicial junto com as citações da mesma obra:

- imagens verticais são exibidas ao lado de uma citação, e as citações mais longas vão para elas, onde há mais espaço;
- no computador, as imagens horizontais aparecem sozinhas, seguidas de um slide só com a citação; no celular, a citação aparece sobre a imagem;
- o tamanho da letra diminui até a citação caber no cartão e, se ainda assim não couber, o cartão passa a ter rolagem.


### 🏆 Conquistas

O Stellifer possui um sistema de conquistas que transforma o registro das obras em uma pequena jornada.

As conquistas são desbloqueadas conforme o usuário utiliza a plataforma e realiza determinadas ações.

Há conquistas por adicionar imagens às obras e anotações e por guardar vídeos nas obras, com marcos progressivos de quantidade. Cada conquista pode conceder **XP**, contribuindo para a evolução do nível do usuário.

![Conquistas](docs/screenshots/conquistas.png)


### 👤 Perfil

O perfil reúne informações pessoais do usuário e um resumo de sua jornada dentro do Stellifer.

Entre as informações apresentadas estão:

- nome;
- nome de usuário;
- e-mail;
- nível;
- XP;
- quantidade de obras;
- obras concluídas;
- anotações;
- obras favoritas.

![Perfil](docs/screenshots/perfil.png)


### 📊 Estatísticas

A página de estatísticas permite visualizar os hábitos do usuário dentro do diário.

Entre as informações apresentadas estão:

- distribuição das avaliações;
- frequência de atividades;
- período atual;
- histórico geral;
- evolução da utilização do diário;
- resumo do perfil;
- conquistas.

![Estatísticas](docs/screenshots/estatisticas.png)


### 📝 Anotações e citações

O usuário também pode registrar suas próprias impressões sobre as obras.

É possível guardar:

- anotações pessoais;
- citações marcantes;
- imagens relacionadas à obra.

As anotações são salvas automaticamente como rascunhos neste navegador enquanto você escreve e são recuperadas ao abrir novamente o formulário. Ao salvar a anotação, o rascunho local é removido.

Dessa forma, o Stellifer funciona não apenas como um catálogo, mas também como um espaço para registrar as experiências e lembranças associadas a cada história.

![Anotações e citações](docs/screenshots/anotacoes.png)


### 🧚 Fadinha e fadinho

Um dos elementos especiais do Stellifer é a pequena fadinha que voa pelas páginas e acompanha o usuário durante sua jornada.

Um botão na tela permite trocar entre a **fadinha** e o **fadinho**. A escolha fica salva no navegador.

<table>
  <tr>
    <td align="center"><img src="imagens/mascote-fadinha.png" width="260" alt="Fadinha voando"><br><sub>Fadinha voando</sub></td>
    <td align="center"><img src="imagens/mascote-fadinha-leitura.png" width="260" alt="Fadinha lendo"><br><sub>Lendo um livro</sub></td>
    <td align="center"><img src="imagens/mascote-fadinha-balanco.png" width="260" alt="Fadinha se balançando"><br><sub>Balançando no raminho</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="imagens/mascote-fadinha-cocegas.png" width="260" alt="Fadinha rindo"><br><sub>Rindo das cócegas</sub></td>
    <td align="center"><img src="imagens/mascote-fadinha-curiosa.png" width="260" alt="Fadinha curiosa"><br><sub>Curiosa</sub></td>
    <td align="center"><img src="imagens/mascote-fadinha-achou.png" width="260" alt="Fadinha encontrada"><br><sub>“Você me achou!”</sub></td>
  </tr>
  <tr>
    <td align="center" colspan="3"><img src="imagens/mascote-fadinho-cabeca-menor.png" width="520" alt="Poses do fadinho"><br><sub>O fadinho e suas poses</sub></td>
  </tr>
</table>

Enquanto o usuário navega, ela:

- voa pela tela e acompanha o cursor com o olhar, piscando de vez em quando;
- pousa nos cartões, no carrossel e nos raminhos que enfeitam as laterais da página para ler, se balançar ou só observar;
- de tempos em tempos se esconde em outra parte da página, esperando ser encontrada;
- reage ao clique com uma fala, rindo das cócegas ou levando um susto se estava concentrada na leitura.

Para quem ativou a opção de reduzir movimento no sistema, ela fica parada e troca de pose sem animações de voo.


### 🗺️ Tutorial de boas-vindas

Depois do cadastro, no primeiro acesso à página inicial, a fadinha apresenta o Stellifer em um tutorial de cinco etapas. Ela voa até cada parte que está explicando:

1. como adicionar a primeira obra;
2. como guardar vídeos do YouTube em uma obra;
3. a busca e os filtros do Meu Diário;
4. os gráficos de estatísticas;
5. as páginas de Conquistas e Perfil.

O tutorial pode ser pulado a qualquer momento e só aparece uma vez para cada usuário neste navegador.


---

## 🌟 Principais funcionalidades

### 📚 Diário pessoal

- Cadastro de obras.
- Organização das obras por status.
- Busca por título ou autor.
- Filtros por tipo.
- Sistema de favoritos.
- Página individual para cada obra.

### ⭐ Avaliações

- Avaliação de 1 a 5 estrelas.
- Visualização das avaliações.
- Distribuição das notas nas estatísticas.

### 📝 Registros pessoais

- Anotações sobre as obras.
- Citações favoritas.
- Imagens relacionadas às histórias.
- Registro da experiência pessoal com cada obra.

### 🏆 Gamificação

- Sistema de XP.
- Níveis do usuário.
- Conquistas desbloqueáveis.
- Recompensas por ações realizadas dentro do diário.

### 📊 Estatísticas

- Distribuição das avaliações.
- Frequência de atividades.
- Períodos de análise.
- Histórico geral.
- Resumo da atividade do usuário.

### 👤 Perfil

- Informações do usuário.
- Foto de perfil.
- Nome de usuário.
- Nível e XP.
- Resumo da utilização do diário.

### 🎨 Personalização

- Tema claro e escuro.
- Interface inspirada em um diário.
- Fadinha ou fadinho como companheiro, com poses e interações.
- Tutorial de boas-vindas guiado pela fadinha.
- Elementos visuais e animações para tornar a experiência mais agradável.


---

## 🔐 Autenticação

O Stellifer possui sistema de autenticação para separar os dados de cada usuário.

O sistema contempla:

- cadastro;
- login;
- identificação do usuário;
- acesso às informações pessoais;
- proteção das funcionalidades relacionadas ao perfil;
- armazenamento das credenciais através de variáveis de ambiente.

As informações sensíveis de configuração do banco de dados são mantidas em um arquivo `.env`, que não faz parte do repositório público.


---

## 🛠️ Tecnologias utilizadas

### Front-end

- HTML5
- CSS3
- JavaScript

### Back-end

- Node.js
- Express

### Banco de dados

- MySQL

### Desenvolvimento

- Visual Studio Code
- Git
- GitHub

A aplicação foi desenvolvida utilizando JavaScript tanto no front-end quanto no back-end, com Node.js e Express responsáveis pela comunicação entre a aplicação e o banco de dados MySQL.


---

## 🗄️ Banco de dados

O Stellifer utiliza um banco de dados relacional desenvolvido em MySQL.

O modelo foi pensado para representar os principais elementos da aplicação, incluindo:

- usuários;
- diários;
- obras;
- itens do diário;
- avaliações;
- relacionamentos entre usuários e suas obras.

As relações entre entidades são representadas através de estruturas relacionais e tabelas intermediárias quando necessário, evitando a duplicação de informações e mantendo a organização dos dados.

![Modelo Entidade-Relacionamento do Stellifer](imagens/MER.png)

Para que as mídias sejam armazenadas corretamente, `item_diario.imagens` e `anotacao.imagens` devem ser do tipo `LONGTEXT`: ambas guardam listas JSON com imagens em base64, e `item_diario.imagens` também guarda referências de vídeos. Links do YouTube são armazenados apenas pelo identificador do vídeo, sem copiar o arquivo para o banco. Vídeos MP4/WebM salvos em versões anteriores permanecem compatíveis. Se alguma coluna existente usar um tipo menor, migre-a para `LONGTEXT`, preservando as restrições de nulabilidade e valor padrão já configuradas. Para conferir os tipos atuais, use `SHOW COLUMNS FROM item_diario LIKE 'imagens';` e `SHOW COLUMNS FROM anotacao LIKE 'imagens';`.

Para a apresentação acadêmica, consulte o [roteiro completo](docs/apresentacao.md), incluindo modelagem, álgebra relacional, objetos SQL, índice, transação e conexão da aplicação com o banco.

Para criar uma base nova, use `sql/Stellifer_db1.sql`. Para atualizar uma base que já contém dados, use `sql/01_migrar_banco_existente.sql`; não execute o script de criação inicial sobre a base existente. Os testes seguros para a apresentação estão em `sql/02_testes_apresentacao.sql`.


---

## 🧩 Estrutura do projeto

A estrutura geral do projeto é organizada de forma a separar os arquivos da interface, scripts, imagens, servidor e documentação.

```text
Stellifer2.0/
│
├── css/
│   ├── ...
│   └── ...
│
├── js/
│   ├── ...
│   └── ...
│
├── imagens/
│   ├── ...
│   └── ...
│
├── docs/
│   └── screenshots/
│       ├── diario.png
│       ├── obra.png
│       ├── conquistas.png
│       ├── perfil.png
│       ├── estatisticas.png
│       ├── anotacoes.png
│       └── companheiro.png
│
├── server.js
├── package.json
├── .env
├── .gitignore
└── README.md