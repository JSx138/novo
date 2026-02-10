import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET todos os utilizadores
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM utilizadores');
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar utilizadores:', err);
    res.status(500).json({ erro: 'Erro ao buscar utilizadores' });
  }
});

// GET utilizador por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM utilizadores WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Utilizador não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao buscar utilizador:', err);
    res.status(500).json({ erro: 'Erro ao buscar utilizador' });
  }
});

// POST novo utilizador
router.post('/', async (req, res) => {
  try {
    const { email, hash_palavra_passe } = req.body;
    
    if (!email || !hash_palavra_passe) {
      return res.status(400).json({ erro: 'Email e hash_palavra_passe são obrigatórios' });
    }
    
    const result = await pool.query(
      'INSERT INTO utilizadores (email, hash_palavra_passe, criado_em) VALUES ($1, $2, NOW()) RETURNING *',
      [email, hash_palavra_passe]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao criar utilizador:', err);
    res.status(500).json({ erro: 'Erro ao criar utilizador' });
  }
});

// PUT atualizar utilizador
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { email, hash_palavra_passe } = req.body;
    
    const result = await pool.query(
      'UPDATE utilizadores SET email = COALESCE($1, email), hash_palavra_passe = COALESCE($2, hash_palavra_passe) WHERE id = $3 RETURNING *',
      [email, hash_palavra_passe, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Utilizador não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao atualizar utilizador:', err);
    res.status(500).json({ erro: 'Erro ao atualizar utilizador' });
  }
});

// DELETE utilizador
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM utilizadores WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ erro: 'Utilizador não encontrado' });
    }
    
    res.json({ mensagem: 'Utilizador eliminado com sucesso' });
  } catch (err) {
    console.error('Erro ao eliminar utilizador:', err);
    res.status(500).json({ erro: 'Erro ao eliminar utilizador' });
  }
});

export default router;
