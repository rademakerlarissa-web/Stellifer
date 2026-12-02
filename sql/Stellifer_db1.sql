-- Inicialização para uma instalação nova. Para uma base existente, use
-- 01_migrar_banco_existente.sql para preservar os registros.
-- Cria o banco com suporte a acentos, emojis e comparações sem diferenciar maiúsculas.
CREATE DATABASE IF NOT EXISTS stellifer_db1
    CHARACTER SET utf8mb4 #para acentuação e emojis
    COLLATE utf8mb4_unicode_ci; #Não difere letra maiuscula e minuscula

-- Seleciona o banco que receberá as tabelas e os demais objetos.
USE stellifer_db1; #Equivale a fazer um cd para dentro da pasta do projeto antes de rodar comandos nela.

-- Armazena os dados de conta, perfil e progresso de cada usuário.
CREATE TABLE usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    nome_usuario VARCHAR(50) NOT NULL UNIQUE, #UNIQUE = dois usuários não podem ter o mesmo nome de usuário
    email VARCHAR(150) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    foto_perfil LONGTEXT,
    xp INT NOT NULL DEFAULT 0,
    moedas INT NOT NULL DEFAULT 0,
    nivel INT NOT NULL DEFAULT 1
);

-- Mantém os tipos de obra permitidos, como filme, livro e série.
CREATE TABLE tipo (
    id_tipo INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE
);

-- Insere os tipos iniciais de obra no catálogo.
INSERT INTO tipo (nome) VALUES #DML
('Filme'),
('Livro'),
('Anime'),
('Mangá'),
('Série'),
('Dorama');



-- Armazena as informações compartilhadas de cada obra e seu tipo.
CREATE TABLE obra (
    id_obra INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(200) NOT NULL,
    sinopse TEXT,
    capa LONGTEXT,
    autor VARCHAR(200),
    id_tipo INT NOT NULL,

    FOREIGN KEY (id_tipo)
        REFERENCES tipo(id_tipo)
);

-- Mantém a lista de gêneros sem duplicar seus nomes.
CREATE TABLE genero (
    id_genero INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL UNIQUE
);

-- Resolve a relação N:M entre obras e gêneros.
CREATE TABLE obra_genero (
    id_obra INT NOT NULL,
    id_genero INT NOT NULL,

    PRIMARY KEY (id_obra, id_genero),

    FOREIGN KEY (id_obra)
        REFERENCES obra(id_obra),

    FOREIGN KEY (id_genero)
        REFERENCES genero(id_genero)
);

-- Cria um diário para cada usuário e armazena suas preferências.
CREATE TABLE diario (
    id_diario INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    tema VARCHAR(50),
    id_usuario INT NOT NULL UNIQUE,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
);

-- Registra a experiência pessoal do usuário com cada obra.
CREATE TABLE item_diario (
    id_item INT AUTO_INCREMENT PRIMARY KEY,
    nota TINYINT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'em_andamento',
    data_inicio DATE,
    data_conclusao DATE,
    imagens LONGTEXT,
    texto TEXT,
    melhores_momentos TEXT,
    citacoes TEXT,
    favorito BOOLEAN DEFAULT FALSE, #selecionar se uma obra´é favorita ou não
    data_adicionado DATETIME DEFAULT CURRENT_TIMESTAMP,
    id_diario INT NOT NULL,
    id_obra INT NOT NULL,

    CHECK (nota IS NULL OR nota BETWEEN 1 AND 5),
    CHECK (status IN ('concluida', 'em_andamento', 'abandonada', 'quero')),

    FOREIGN KEY (id_diario)
        REFERENCES diario(id_diario),

    FOREIGN KEY (id_obra)
        REFERENCES obra(id_obra)
);

-- Armazena anotações associadas a um item específico do diário.
CREATE TABLE anotacao (
    id_anotacao INT AUTO_INCREMENT PRIMARY KEY,
    episodio_capitulo VARCHAR(60),
    nota TINYINT, #estrelas exclusivas do episódio/capitulo (não afeta a nota geral)
    titulo VARCHAR(200),
    data DATETIME,
    imagens LONGTEXT,
    texto TEXT,
    id_item INT NOT NULL,

    CHECK (nota IS NULL OR nota BETWEEN 1 AND 5),

    FOREIGN KEY (id_item)
        REFERENCES item_diario(id_item)
);

-- Guarda as definições das conquistas disponíveis no sistema.
CREATE TABLE conquista (
    id_conquista INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    xp INT NOT NULL
);

-- Resolve a relação N:M entre usuários e conquistas desbloqueadas.
CREATE TABLE usuario_conquista (
    id_usuario INT NOT NULL,
    id_conquista INT NOT NULL,
    data_conquista DATETIME,

    PRIMARY KEY (id_usuario, id_conquista),

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_conquista)
        REFERENCES conquista(id_conquista)
);

-- Garante armazenamento amplo para imagens de anotações.
ALTER TABLE anotacao MODIFY imagens LONGTEXT NULL;

-- Ajusta o tipo da foto de perfil e define o valor padrão do XP.
ALTER TABLE usuario MODIFY foto_perfil LONGTEXT NULL;
ALTER TABLE usuario MODIFY xp INT NOT NULL DEFAULT 0;

-- Acelera consultas de itens filtradas por status e nota.
CREATE INDEX idx_item_diario_status_nota
    ON item_diario (status, nota);

-- Acelera consultas e filtros por data de início da obra.
CREATE INDEX idx_item_diario_data_inicio
    ON item_diario (data_inicio);

-- Acelera a busca e ordenação de anotações de um item.
CREATE INDEX idx_anotacao_item_data
    ON anotacao (id_item, data);

-- Cria um índice para localizar conquistas por usuário.
CREATE INDEX idx_usuario_conquista_usuario
    ON usuario_conquista (id_usuario);

-- Registra eventos de desbloqueio para analise de conquistas e recompensas.
CREATE TABLE IF NOT EXISTS auditoria_conquista (
    id_auditoria INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_conquista INT NOT NULL,
    acao VARCHAR(20) NOT NULL,
    data_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario),

    FOREIGN KEY (id_conquista)
        REFERENCES conquista(id_conquista)
);

-- Junta dados do diário, obra e tipo para facilitar consultas por usuário.
CREATE OR REPLACE VIEW vw_obras_usuario AS
SELECT d.id_usuario,
       i.id_item,
       i.status,
       i.nota,
       i.favorito,
       i.data_inicio,
       i.data_conclusao,
       o.id_obra,
       o.titulo,
       o.autor,
       t.nome AS tipo
FROM item_diario i
JOIN diario d ON d.id_diario = i.id_diario
JOIN obra o ON o.id_obra = i.id_obra
JOIN tipo t ON t.id_tipo = o.id_tipo;

-- Troca o terminador para permitir a definição de rotinas com vários comandos.
DELIMITER //

-- Remove a versão anterior da função para permitir recriá-la.
DROP FUNCTION IF EXISTS fn_contar_anotacoes//

-- Retorna quantas anotações pertencem ao item informado.
CREATE FUNCTION fn_contar_anotacoes(p_id_item INT)
RETURNS INT
DETERMINISTIC
READS SQL DATA
RETURN (
    SELECT COUNT(*)
    FROM anotacao
    WHERE id_item = p_id_item
)//

-- Remove a versão anterior do procedimento para permitir recriá-lo.
DROP PROCEDURE IF EXISTS sp_registrar_conquista//

-- Registra uma conquista uma única vez e adiciona sua recompensa de XP.
CREATE PROCEDURE sp_registrar_conquista(
    IN p_id_usuario INT,
    IN p_id_conquista INT
)
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM usuario_conquista
        WHERE id_usuario = p_id_usuario
          AND id_conquista = p_id_conquista
    ) THEN
        INSERT INTO usuario_conquista
            (id_usuario, id_conquista, data_conquista)
        VALUES
            (p_id_usuario, p_id_conquista, CURRENT_TIMESTAMP);

        UPDATE usuario u
        JOIN conquista c ON c.id_conquista = p_id_conquista
        SET u.xp = COALESCE(u.xp, 0) + c.xp
        WHERE u.id_usuario = p_id_usuario;
    END IF;
END//

-- Remove o gatilho anterior para permitir recriá-lo.
DROP TRIGGER IF EXISTS trg_auditoria_conquista//

-- Audita automaticamente cada nova conquista associada a um usuário.
CREATE TRIGGER trg_auditoria_conquista
AFTER INSERT ON usuario_conquista
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_conquista
        (id_usuario, id_conquista, acao)
    VALUES
        (NEW.id_usuario, NEW.id_conquista, 'INSERT');
END//

-- Restaura o terminador padrão do cliente SQL.
DELIMITER ;

