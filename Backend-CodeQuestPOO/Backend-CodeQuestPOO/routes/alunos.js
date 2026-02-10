import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET todos os alunos
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, u.email 
      FROM alunos a
      JOIN utilizadores u ON a.utilizador_id = u.id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar alunos:', err);
    res.status(500).json({ erro: 'Erro ao buscar alunos' });
  }
});

// GET aluno por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT a.*, u.email 
      FROM alunos a
      JOIN utilizadores u ON a.utilizador_id = u.id
      WHERE a.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Aluno não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao buscar aluno:', err);
    res.status(500).json({ erro: 'Erro ao buscar aluno' });
  }
});

// POST novo aluno
router.post('/', async (req, res) => {
  try {
    const { utilizador_id, ano, turma, escola } = req.body;
    
    if (!utilizador_id || !ano || !turma || !escola) {
      return res.status(400).json({ erro: 'Todos os campos são obrigatórios' });
    }
    
    const result = await pool.query(
      'INSERT INTO alunos (utilizador_id, ano, turma, escola) VALUES ($1, $2, $3, $4) RETURNING *',
      [utilizador_id, ano, turma, escola]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao criar aluno:', err);
    res.status(500).json({ erro: 'Erro ao criar aluno' });
  }
});

// PUT atualizar aluno
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { ano, turma, escola } = req.body;
    
    const result = await pool.query(
      'UPDATE alunos SET ano = COALESCE($1, ano), turma = COALESCE($2, turma), escola = COALESCE($3, escola) WHERE id = $4 RETURNING *',
      [ano, turma, escola, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Aluno não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao atualizar aluno:', err);
    res.status(500).json({ erro: 'Erro ao atualizar aluno' });
  }
});

// DELETE aluno
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM alunos WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Aluno não encontrado' });
    }
    
    res.json({ mensagem: 'Aluno eliminado com sucesso' });
  } catch (err) {
    console.error('Erro ao eliminar aluno:', err);
    res.status(500).json({ erro: 'Erro ao eliminar aluno' });
  }
});

export default router;
