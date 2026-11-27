-- Migração repetível para o banco já preenchido.
-- Não remove tabelas nem registros; só corrige tipos e cria objetos ausentes.
USE stellifer_db1;

-- Usa um terminador alternativo para definir o procedimento de migração.
DELIMITER //

-- Recria o procedimento auxiliar que verifica e aplica ajustes condicionais.
DROP PROCEDURE IF EXISTS sp_migrar_esquema_stellifer//
CREATE PROCEDURE sp_migrar_esquema_stellifer()
BEGIN
    DECLARE tem_xp INT DEFAULT 0;
    DECLARE tem_xp_conquista INT DEFAULT 0;
    DECLARE tipo_episodio VARCHAR(64);
    DECLARE existe_indice INT DEFAULT 0;
    DECLARE existe_check INT DEFAULT 0;

    -- Detecta a coluna atual de XP e o nome antigo encontrado em alguns esquemas.
    SELECT COUNT(*) INTO tem_xp
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'conquista'
      AND column_name = 'xp';

    SELECT COUNT(*) INTO tem_xp_conquista
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'conquista'
      AND column_name = 'xp_conquista';

    -- Renomeia o XP legado apenas se o nome usado pela aplicação ainda não existir.
    IF tem_xp = 0 AND tem_xp_conquista > 0 THEN
        ALTER TABLE conquista CHANGE COLUMN xp_conquista xp INT NOT NULL;
    END IF;

    -- Confere se episódio/capítulo aceita texto como a aplicação envia.
    SELECT data_type INTO tipo_episodio
    FROM information_schema.columns
    WHERE table_schema = DATABASE()
      AND table_name = 'anotacao'
      AND column_name = 'episodio_capitulo'
    LIMIT 1;

    IF tipo_episodio IS NOT NULL AND tipo_episodio <> 'varchar' THEN
        ALTER TABLE anotacao
            MODIFY COLUMN episodio_capitulo VARCHAR(60) NULL;
    END IF;

    -- Adiciona a regra de status se ainda não estiver definida no esquema.
    SELECT COUNT(*) INTO existe_check
    FROM information_schema.table_constraints
    WHERE constraint_schema = DATABASE()
      AND table_name = 'item_diario'
      AND constraint_name = 'chk_item_diario_status'
      AND constraint_type = 'CHECK';
    IF existe_check = 0 THEN
        ALTER TABLE item_diario
            ADD CONSTRAINT chk_item_diario_status
            CHECK (status IN ('concluida', 'em_andamento', 'abandonada', 'quero'));
    END IF;

    -- Amplia campos que armazenam imagens codificadas sem remover seus valores.
    ALTER TABLE usuario
        MODIFY COLUMN foto_perfil LONGTEXT NULL;

    ALTER TABLE anotacao
        MODIFY COLUMN imagens LONGTEXT NULL;

    -- Cria índices apenas quando ainda não existem.
    SELECT COUNT(*) INTO existe_indice
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'item_diario'
      AND index_name = 'idx_item_diario_status_nota';
    IF existe_indice = 0 THEN
        CREATE INDEX idx_item_diario_status_nota
            ON item_diario (status, nota);
    END IF;

    SELECT COUNT(*) INTO existe_indice
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'item_diario'
      AND index_name = 'idx_item_diario_data_inicio';
    IF existe_indice = 0 THEN
        CREATE INDEX idx_item_diario_data_inicio
            ON item_diario (data_inicio);
    END IF;

    SELECT COUNT(*) INTO existe_indice
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = 'anotacao'
      AND index_name = 'idx_anotacao_item_data';
    IF existe_indice = 0 THEN
        CREATE INDEX idx_anotacao_item_data
            ON anotacao (id_item, data);
    END IF;

END//

-- Executa a migração e remove o procedimento auxiliar temporário.
CALL sp_migrar_esquema_stellifer()//
DROP PROCEDURE sp_migrar_esquema_stellifer//

DELIMITER ;

-- Cria a tabela de auditoria sem interferir se ela já existir.
CREATE TABLE IF NOT EXISTS auditoria_conquista (
    id_auditoria INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_conquista INT NOT NULL,
    acao VARCHAR(20) NOT NULL,
    data_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
    FOREIGN KEY (id_conquista) REFERENCES conquista(id_conquista)
);

-- Recria a view que simplifica a consulta dos itens do diário com suas obras.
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

DELIMITER //

-- Recria a função que conta anotações associadas a um item.
DROP FUNCTION IF EXISTS fn_contar_anotacoes//
CREATE FUNCTION fn_contar_anotacoes(p_id_item INT)
RETURNS INT
DETERMINISTIC
READS SQL DATA
RETURN (
    SELECT COUNT(*)
    FROM anotacao
    WHERE id_item = p_id_item
)//

-- Recria a procedure que registra uma conquista e concede XP uma única vez.
DROP PROCEDURE IF EXISTS sp_registrar_conquista//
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

-- Recria o trigger que audita cada conquista recém-registrada.
DROP TRIGGER IF EXISTS trg_auditoria_conquista//
CREATE TRIGGER trg_auditoria_conquista
AFTER INSERT ON usuario_conquista
FOR EACH ROW
BEGIN
    INSERT INTO auditoria_conquista
        (id_usuario, id_conquista, acao)
    VALUES
        (NEW.id_usuario, NEW.id_conquista, 'INSERT');
END//

-- Restaura o terminador padrão do cliente MySQL.
DELIMITER ;
