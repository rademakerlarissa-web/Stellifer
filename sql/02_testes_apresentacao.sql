-- Seleciona o banco utilizado pelos testes e demonstrações.
USE stellifer_db1;

-- Arquivo exclusivamente para testes e demonstração da apresentação.
-- Os testes de alteração usam transação e ROLLBACK para não modificar dados reais.

-- WHERE filtra títulos que contêm a letra "a"; ORDER BY organiza alfabeticamente.
SELECT id_obra, titulo
FROM obra
WHERE titulo LIKE '%a%'
ORDER BY titulo;

-- JOIN combina itens do diário com o usuário e a obra correspondentes.
SELECT d.id_usuario, o.titulo, i.status, i.nota
FROM item_diario i
JOIN diario d ON d.id_diario = i.id_diario
JOIN obra o ON o.id_obra = i.id_obra;

-- A subconsulta encontra obras favoritas e a consulta externa retorna seus títulos.
SELECT titulo
FROM obra
WHERE id_obra IN (
    SELECT id_obra
    FROM item_diario
    WHERE favorito = 1
);

-- GROUP BY conta itens por status; HAVING mantém grupos com pelo menos um item.
SELECT status, COUNT(*) AS quantidade
FROM item_diario
GROUP BY status
HAVING COUNT(*) >= 1;

-- Inicia uma transação para demonstrar INSERT, UPDATE e DELETE sem persistir alterações.
START TRANSACTION;

-- Insere um usuário temporário para demonstrar a criação de registros.
SET @usuario_teste = CONCAT('teste_', REPLACE(UUID(), '-', ''));
INSERT INTO usuario
    (nome, nome_usuario, email, senha)
VALUES
    ('Teste Apresentacao', @usuario_teste, CONCAT(@usuario_teste, '@stellifer.local'), 'teste');

-- Altera o nome do usuário temporário usando uma condição WHERE.
UPDATE usuario
SET nome = 'Teste Atualizado'
WHERE nome_usuario = @usuario_teste;

-- Remove somente o usuário temporário criado neste teste.
DELETE FROM usuario
WHERE nome_usuario = @usuario_teste;

-- Desfaz as três operações acima e preserva os dados originais.
ROLLBACK;

-- Inicia um teste de UPDATE em um registro existente, que será revertido.
START TRANSACTION;

-- Incrementa temporariamente o saldo do usuário identificado.
UPDATE usuario
SET moedas = moedas + 1
WHERE id_usuario = 1;

-- Exibe o valor alterado temporariamente para conferência.
SELECT id_usuario, moedas
FROM usuario
WHERE id_usuario = 1;

-- Restaura o saldo original ao desfazer a transação.
ROLLBACK;

-- Inicia um teste de exclusão de anotação que será revertido.
START TRANSACTION;

-- Exclui temporariamente a anotação de menor identificador.
DELETE FROM anotacao
WHERE id_anotacao = (
    SELECT id_anotacao
    FROM (
        SELECT id_anotacao
        FROM anotacao
        ORDER BY id_anotacao
        LIMIT 1
    ) AS anotacao_teste
);

-- Mostra a contagem durante a transação, após a exclusão temporária.
SELECT COUNT(*) AS anotacoes_antes_do_commit
FROM anotacao;

-- Recupera a anotação excluída e preserva os dados originais.
ROLLBACK;

-- Consulta a view filtrando as obras de um usuário e ordenando pelo título.
SELECT *
FROM vw_obras_usuario
WHERE id_usuario = 1
ORDER BY titulo;

-- Usa a função para contar as anotações de cada item do diário.
SELECT id_item, fn_contar_anotacoes(id_item) AS total_anotacoes
FROM item_diario;

-- Testa procedure e trigger com registros temporários dentro de uma transação.
START TRANSACTION;

-- Cria um usuário temporário para a demonstração, sem persistir seus dados.
SET @usuario_teste = CONCAT('teste_proc_', REPLACE(UUID(), '-', ''));
INSERT INTO usuario (nome, nome_usuario, email, senha)
VALUES ('Teste Procedure', @usuario_teste, CONCAT(@usuario_teste, '@stellifer.local'), 'teste');
SET @id_usuario_teste = LAST_INSERT_ID();

-- Cria uma conquista temporária e captura seu identificador.
INSERT INTO conquista (nome, descricao, xp)
VALUES ('Conquista de teste', 'Registro temporário para demonstração', 1);
SET @id_conquista_teste = LAST_INSERT_ID();

-- Registra a conquista: a procedure insere a relação e soma XP.
CALL sp_registrar_conquista(@id_usuario_teste, @id_conquista_teste);

-- Confere o evento criado pelo trigger de auditoria.
SELECT id_usuario, id_conquista, acao, data_registro
FROM auditoria_conquista
WHERE id_usuario = @id_usuario_teste
  AND id_conquista = @id_conquista_teste;

-- Desfaz usuário, conquista, relação, XP e auditoria de teste.
ROLLBACK;

-- Consulta 1 da álgebra relacional: seleção de favoritos e projeção dos títulos.
-- π titulo (σ favorito=1 (item_diario) ⋈ obra)
SELECT o.titulo
FROM item_diario i
JOIN obra o ON o.id_obra = i.id_obra
WHERE i.favorito = 1;

-- Consulta 2 da álgebra relacional: filtra obras concluídas e projeta título e autor.
-- π titulo, autor (σ status='concluida' (item_diario ⋈ obra))
SELECT o.titulo, o.autor
FROM item_diario i
JOIN obra o ON o.id_obra = i.id_obra
WHERE i.status = 'concluida';

-- Consulta 3 da álgebra relacional: combina diário, itens e anotações para obter usuários.
-- π id_usuario (diario ⋈ item_diario ⋈ anotacao)
SELECT DISTINCT d.id_usuario
FROM diario d
JOIN item_diario i ON i.id_diario = d.id_diario
JOIN anotacao a ON a.id_item = i.id_item;

-- EXPLAIN mostra o plano de execução e os índices considerados pelo MySQL.
EXPLAIN
SELECT id_item, status, nota
FROM item_diario
WHERE status = 'concluida' AND nota >= 4;

-- Exemplo de transação confirmada; na aplicação, COMMIT persiste as alterações concluídas.
-- START TRANSACTION;
-- UPDATE usuario SET moedas = moedas + 10 WHERE id_usuario = 1;
-- COMMIT;
