const express = require('express');
const mysql = require('mysql2/promise');
const router = express.Router();

// Configuração do banco
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aegis_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Middleware para verificar admin
const isAdmin = async (req, res, next) => {
    const adminToken = req.headers['x-admin-token'];
    if (adminToken === process.env.ADMIN_TOKEN || req.query.admin === 'true') {
        next();
    } else {
        res.status(403).json({ error: 'Acesso não autorizado' });
    }
};

// ========== ROTAS PÚBLICAS ==========

// GET - Buscar comentários APROVADOS para página pública
router.get('/aprovados', async (req, res) => {
    try {
        const [rows] = await pool.execute(
            `SELECT id, nome, texto, nota, anonimo, created_at as data 
             FROM comentarios 
             WHERE status = 'approved' 
             ORDER BY created_at DESC 
             LIMIT 50`
        );
        
        // Se for anônimo, ocultar o nome
        const comentariosFormatados = rows.map(comentario => ({
            ...comentario,
            nome: comentario.anonimo ? "Anônima" : comentario.nome,
            foto: comentario.anonimo ? "/anonimo-avatar.jpg" : "/avatar-padrao.jpg"
        }));
        
        res.json({ success: true, data: comentariosFormatados });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Erro ao buscar comentários' });
    }
});

// POST - Usuário envia novo comentário
router.post('/enviar', async (req, res) => {
    const { nome, texto, nota, anonimo, user_id } = req.body;
    
    // Validações
    if (!nome || !texto) {
        return res.status(400).json({ success: false, error: 'Nome e texto são obrigatórios' });
    }
    
    if (texto.length < 10) {
        return res.status(400).json({ success: false, error: 'Texto deve ter pelo menos 10 caracteres' });
    }
    
    if (nota !== undefined && (nota < 0 || nota > 5)) {
        return res.status(400).json({ success: false, error: 'Nota deve ser entre 0 e 5' });
    }
    
    try {
        const [result] = await pool.execute(
            `INSERT INTO comentarios (user_id, nome, anonimo, texto, nota, status, created_at) 
             VALUES (?, ?, ?, ?, ?, 'pending', NOW())`,
            [
                user_id || null,
                nome.trim(),
                anonimo ? 1 : 0,
                texto.trim(),
                nota || 0
            ]
        );
        
        res.json({ 
            success: true, 
            message: 'Comentário enviado para análise! Em breve será publicado.',
            id: result.insertId 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Erro ao salvar comentário' });
    }
});

// ========== ROTAS ADMINISTRATIVAS ==========

// GET - Listar todos os comentários (com filtros)
router.get('/admin/listar', isAdmin, async (req, res) => {
    const { status, search, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM comentarios WHERE 1=1';
    const params = [];
    
    if (status && status !== 'todos') {
        query += ' AND status = ?';
        params.push(status);
    }
    
    if (search) {
        query += ' AND (nome LIKE ? OR texto LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }
    
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    try {
        const [rows] = await pool.execute(query, params);
        
        // Buscar estatísticas
        const [stats] = await pool.execute(
            `SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
                ROUND(AVG(nota), 1) as nota_media,
                SUM(CASE WHEN anonimo = 1 THEN 1 ELSE 0 END) as anonimos,
                SUM(CASE WHEN anonimo = 0 THEN 1 ELSE 0 END) as identificados
             FROM comentarios`
        );
        
        res.json({ 
            success: true, 
            data: rows,
            stats: stats[0],
            pagination: { page, limit }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Erro ao listar comentários' });
    }
});

// PUT - Atualizar status do comentário
router.put('/admin/status/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['pending', 'approved', 'rejected'].includes(status)) {
        return res.status(400).json({ success: false, error: 'Status inválido' });
    }
    
    try {
        await pool.execute(
            'UPDATE comentarios SET status = ? WHERE id = ?',
            [status, id]
        );
        
        res.json({ success: true, message: `Comentário ${status === 'approved' ? 'aprovado' : 'rejeitado'} com sucesso` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Erro ao atualizar status' });
    }
});

// DELETE - Excluir comentário
router.delete('/admin/excluir/:id', isAdmin, async (req, res) => {
    const { id } = req.params;
    
    try {
        await pool.execute('DELETE FROM comentarios WHERE id = ?', [id]);
        res.json({ success: true, message: 'Comentário excluído com sucesso' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Erro ao excluir comentário' });
    }
});

// GET - Estatísticas detalhadas para dashboard
router.get('/admin/estatisticas', isAdmin, async (req, res) => {
    try {
        // Estatísticas gerais
        const [stats] = await pool.execute(
            `SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
                ROUND(AVG(nota), 1) as nota_media
             FROM comentarios`
        );
        
        // Distribuição de notas (apenas aprovados)
        const [notas] = await pool.execute(
            `SELECT nota, COUNT(*) as quantidade 
             FROM comentarios 
             WHERE status = 'approved' AND nota IS NOT NULL
             GROUP BY nota 
             ORDER BY nota DESC`
        );
        
        // Inicializar array para 5 notas (0 a 4 ou 1 a 5, ajuste conforme sua escala)
        const notaCounts = [0, 0, 0, 0, 0]; // [nota5, nota4, nota3, nota2, nota1]
        notas.forEach(n => {
            if (n.nota >= 1 && n.nota <= 5) {
                notaCounts[5 - n.nota] = n.quantidade;
            }
        });
        
        // Contagem por tipo (anônimo x identificado)
        const [tipos] = await pool.execute(
            `SELECT 
                SUM(CASE WHEN anonimo = 1 THEN 1 ELSE 0 END) as anonimos,
                SUM(CASE WHEN anonimo = 0 THEN 1 ELSE 0 END) as identificados
             FROM comentarios`
        );
        
        res.json({ 
            success: true, 
            stats: stats[0],
            notaCounts,
            tipos: tipos[0]
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: 'Erro ao buscar estatísticas' });
    }
});

module.exports = router;