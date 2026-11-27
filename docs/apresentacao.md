# Roteiro da apresentação — Stellifer

## 1. Objetivo da demonstração

Apresentar o sistema Stellifer e demonstrar que o banco de dados MySQL mantém os dados do diário pessoal, das obras, das anotações e das conquistas por meio de um MER, modelo relacional, DDL, DML, objetos SQL, índices, transações e integração com a aplicação Node.js.

Dados já cadastrados não serão apagados. Os scripts adicionais foram feitos para criar estruturas novas e índices sem recriar tabelas.

## 2. Ordem sugerida da apresentação

1. Mostrar o funcionamento no navegador.
2. Cadastrar ou editar uma obra.
3. Abrir outra página e mostrar o mesmo dado carregado do banco.
4. Mostrar o MER em `imagens/MER.png`.
5. Comparar o MER com as tabelas no MySQL.
6. Executar consultas no MySQL.
7. Demonstrar a view, função, procedure e gatilho.
8. Mostrar o índice com `EXPLAIN`.
9. Mostrar uma transação com `COMMIT` e `ROLLBACK`.
10. Explicar a consulta parametrizada da aplicação.

## 3. Modelagem conceitual

O MER possui entidades como:

- `usuario`;
- `diario`;
- `obra`;
- `tipo`;
- `genero`;
- `item_diario`;
- `anotacao`;
- `conquista`;
- `usuario_conquista`.

Relacionamentos principais:

- usuário possui um diário: cardinalidade 1:1;
- diário contém vários itens: 1:N;
- obra pode aparecer em vários itens: 1:N;
- obra possui vários gêneros e gênero pertence a várias obras: N:M;
- usuário recebe várias conquistas e conquista pertence a vários usuários: N:M.

As relações N:M são implementadas pelas tabelas intermediárias `obra_genero` e `usuario_conquista`.

A participação é obrigatória em dependências como `item_diario.id_diario`, `item_diario.id_obra` e `anotacao.id_item`, pois a nota não pode existir sem sua obra e diário. `anotacao.nota`, `anotacao.episodio_capitulo` e os campos opcionais podem ter participação opcional.

## 4. Modelo relacional e normalização

Chaves primárias identificam cada registro. Chaves estrangeiras ligam os registros aos seus objetos principais.

Mapeamento das relações e chaves:

- `usuario(id_usuario PK)`;
- `diario(id_diario PK, id_usuario FK UNIQUE → usuario.id_usuario)`;
- `tipo(id_tipo PK)`;
- `obra(id_obra PK, id_tipo FK → tipo.id_tipo)`;
- `genero(id_genero PK)`;
- `obra_genero(id_obra PK/FK → obra.id_obra, id_genero PK/FK → genero.id_genero)`;
- `item_diario(id_item PK, id_diario FK → diario.id_diario, id_obra FK → obra.id_obra)`;
- `anotacao(id_anotacao PK, id_item FK → item_diario.id_item)`;
- `conquista(id_conquista PK)`;
- `usuario_conquista(id_usuario PK/FK → usuario.id_usuario, id_conquista PK/FK → conquista.id_conquista)`;
- `auditoria_conquista(id_auditoria PK, id_usuario FK → usuario.id_usuario, id_conquista FK → conquista.id_conquista)`.

Justificativa de normalização:

- gênero foi separado da tabela `obra` para evitar armazenamento repetido;
- a associação obra/gênero ficou em `obra_genero`;
- conquista foi separada da associação usuário/conquista;
- atributos pertencentes à obra ficam em `obra`;
- atributos particulares do registro do usuário ficam em `item_diario`.

Assim, não existe dependência funcional transitiva direta, e os dados são organizados pelo menos na 3FN.

## 5. Álgebra relacional

### Consulta 1 — obras favoritas

**Álgebra:**

```text
π titulo (
    σ favorito = true (item_diario)
    ⋈ item_diario.id_obra = obra.id_obra obra
)
```

**SQL demonstrado:**

```sql
SELECT o.titulo
FROM item_diario i
JOIN obra o ON o.id_obra = i.id_obra
WHERE i.favorito = 1;
```

Esta é uma boa consulta para explicar em detalhes: a seleção filtra apenas itens favoritos e a junção recupera o título da obra.

### Consulta 2 — obras concluídas

```text
π titulo, autor (
    σ status = 'concluida'
    (item_diario ⋈ obra)
)
```

```sql
SELECT o.titulo, o.autor
FROM item_diario i
JOIN obra o ON o.id_obra = i.id_obra
WHERE i.status = 'concluida';
```

### Consulta 3 — usuários que possuem anotações

```text
π id_usuario (
    diario ⋈ item_diario ⋈ anotacao
)
```

```sql
SELECT DISTINCT d.id_usuario
FROM diario d
JOIN item_diario i ON i.id_diario = d.id_diario
JOIN anotacao a ON a.id_item = i.id_item;
```

## 6. DDL e restrições

O projeto usa `CREATE TABLE`, `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL`, `UNIQUE`, `CHECK`, `ALTER TABLE`, tipos adequados e `AUTO_INCREMENT`.

Exemplos de restrições:

- nome de usuário e e-mail são únicos;
- notas devem estar entre 1 e 5;
- status deve pertencer aos valores usados pela aplicação;
- `id_diario` e `id_obra` são obrigatórios em `item_diario`;
- `id_item` é obrigatório em `anotacao`.

Arquivos:

- [sql/Stellifer_db1.sql](../sql/Stellifer_db1.sql) cria o esquema completo para uma instalação nova;
- [sql/01_migrar_banco_existente.sql](../sql/01_migrar_banco_existente.sql) alinha uma base existente sem apagar registros;
- [sql/02_testes_apresentacao.sql](../sql/02_testes_apresentacao.sql) contém consultas, testes e demonstrações;
- os testes que alteram dados usam transação e `ROLLBACK` e não devem remover dados reais.

Não execute o script de instalação inicial sobre uma base já preenchida: use a migração de banco existente.

## 7. DML

O sistema realiza `INSERT`, `UPDATE` e `DELETE` pela API:

- cadastro cria usuário;
- inclusão cria obra e item do diário;
- edição altera obra e item;
- exclusão remove anotações e item.

As consultas usam `WHERE`, `ORDER BY`, `JOIN`, subconsulta e agregação.

Exemplos:

```sql
SELECT d.id_usuario, o.titulo, i.status
FROM item_diario i
JOIN diario d ON d.id_diario = i.id_diario
JOIN obra o ON o.id_obra = i.id_obra
WHERE d.id_usuario = 1;
```

```sql
SELECT status, COUNT(*) AS quantidade
FROM item_diario
GROUP BY status
HAVING COUNT(*) >= 1;
```

O arquivo [sql/02_testes_apresentacao.sql](../sql/02_testes_apresentacao.sql) contém mais exemplos seguros.

## 8. View

Contexto: a view `vw_obras_usuario` junta obra, diário, tipo e item para que consultas da interface não repitam todos os joins.

```sql
CREATE OR REPLACE VIEW vw_obras_usuario AS
SELECT d.id_usuario,
       i.id_item,
       i.status,
       i.nota,
       i.favorito,
       o.titulo,
       o.autor,
       t.nome AS tipo
FROM item_diario i
JOIN diario d ON d.id_diario = i.id_diario
JOIN obra o ON o.id_obra = i.id_obra
JOIN tipo t ON t.id_tipo = o.id_tipo;
```

Exemplo:

```sql
SELECT *
FROM vw_obras_usuario
WHERE id_usuario = 1
ORDER BY titulo;
```

## 9. Função

A função `fn_contar_anotacoes` recebe o identificador de um item e retorna sua quantidade de anotações.

```sql
SELECT id_item, fn_contar_anotacoes(id_item) AS total_anotacoes
FROM item_diario;
```

Ela reutiliza uma regra de contagem em uma única função armazenada.

## 10. Procedure

A procedure `sp_registrar_conquista` verifica se o usuário já possui uma conquista. Se ainda não possuir, cria o relacionamento e soma os XP da conquista ao usuário.

O arquivo de testes chama a procedure dentro de uma transação, cria usuário e conquista temporários e executa `ROLLBACK` no final. Assim, a demonstração também aciona o gatilho sem manter alterações nos dados reais.

O gatilho `trg_auditoria_conquista` registra automaticamente essa inserção na tabela `auditoria_conquista`.

## 11. Gatilho

Contexto: auditoria de conquistas desbloqueadas.

```sql
CREATE TRIGGER trg_auditoria_conquista
AFTER INSERT ON usuario_conquista
FOR EACH ROW
INSERT INTO auditoria_conquista
    (id_usuario, id_conquista, acao)
VALUES
    (NEW.id_usuario, NEW.id_conquista, 'INSERT');
```

Demonstração:

```sql
SELECT *
FROM auditoria_conquista
ORDER BY data_registro DESC;
```

## 12. Índices

Índices adicionados:

- `idx_item_diario_status_nota`;
- `idx_item_diario_data_inicio`;
- `idx_anotacao_item_data`;
- `idx_usuario_conquista_usuario`.

Exemplo de justificativa: o índice em `status` e `nota` atende consultas por status e avaliação. O índice em `id_item, data` facilita a busca e ordenação das anotações.

Demonstração:

```sql
EXPLAIN
SELECT *
FROM vw_obras_usuario
WHERE status = 'concluida';

EXPLAIN
SELECT *
FROM anotacao
WHERE id_item = 1
ORDER BY data DESC;
```

Na apresentação, comparar `possible_keys`, `key`, `rows` e `type`. Para focar no índice composto criado para status e nota, use também:

```sql
EXPLAIN
SELECT id_item, status, nota
FROM item_diario
WHERE status = 'concluida' AND nota >= 4;
```

## 13. Transação

A atualização de uma obra utiliza uma transação real no arquivo `rotas/stellifer.js`.

Ela altera:

1. os dados da obra;
2. os relacionamentos em `obra_genero`;
3. os dados do item do diário.

Se algum comando falhar, o código executa `ROLLBACK`. Caso todos os comandos terminem, executa `COMMIT`.

Exemplo demonstrável no MySQL:

```sql
START TRANSACTION;
UPDATE usuario SET moedas = moedas + 10 WHERE id_usuario = 1;
COMMIT;
```

Para demonstrar reversão:

```sql
START TRANSACTION;
UPDATE usuario SET moedas = moedas - 10 WHERE id_usuario = 1;
ROLLBACK;
```

Propriedades ACID:

- **Atomicidade:** todas as partes da atualização são confirmadas ou nenhuma é confirmada;
- **Consistência:** a transação preserva chaves estrangeiras e regras do banco;
- **Isolamento:** cada transação não deve observar alterações parciais de outra transação;
- **Durabilidade:** após `COMMIT`, os dados confirmados permanecem no banco.

## 14. Conexão com Node.js

A aplicação usa o driver `mysql2` com `Promise` e consultas parametrizadas.

Exemplo:

```javascript
const [usuarios] = await db.execute(
    `SELECT id_usuario, nome, nome_usuario, email, senha, foto_perfil, xp
     FROM usuario
     WHERE email = ? OR nome_usuario = ?
     LIMIT 1`,
    [identificacao, identificacao]
);
```

Os valores são enviados separadamente por `?`. O driver evita a interpretação dos parâmetros como código SQL, prevenindo SQL injection.

A autenticação usa o módulo [repositories/usuarioRepository.js](../repositories/usuarioRepository.js) como Repository: cadastro e login delegam nele as consultas parametrizadas de usuário, separando o acesso SQL das rotas HTTP. As demais rotas seguem usando a camada de rotas para suas consultas.

## 15. Dados atuais antes e depois da migração

Antes da migração:

- 9 anotações;
- 15 itens do diário.

Depois da migração:

- 9 anotações;
- 15 itens do diário.

Nenhuma tabela foi apagada e nenhuma linha foi removida pela migração de objetos avançados.
