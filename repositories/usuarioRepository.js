module.exports = function criarUsuarioRepository(conexao) {
    const db = conexao.promise();

    return {
        async encontrarDuplicado(nomeUsuario, email) {
            const [usuarios] = await db.execute(
                `SELECT id_usuario
                 FROM usuario
                 WHERE nome_usuario = ? OR email = ?
                 LIMIT 1`,
                [nomeUsuario, email]
            );
            return usuarios.length > 0;
        },

        async criar({ nome, nomeUsuario, email, senha }) {
            const [resultado] = await db.execute(
                `INSERT INTO usuario (nome, nome_usuario, email, senha)
                 VALUES (?, ?, ?, ?)`,
                [nome, nomeUsuario, email, senha]
            );
            return resultado.insertId;
        },

        async encontrarPorIdentificacao(identificacao) {
            const [usuarios] = await db.execute(
                `SELECT id_usuario, nome, nome_usuario, email, senha, foto_perfil, xp
                 FROM usuario
                 WHERE email = ? OR nome_usuario = ?
                 LIMIT 1`,
                [identificacao, identificacao]
            );
            return usuarios[0] || null;
        }
    };
};
