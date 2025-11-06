// app.js — Scaffold de cadastro para restaurante
// Objetivo: classes de domínio do restaurante (Prato, Menu, Restaurante, Pedido, Cliente)
// e código do formulário para cadastro de usuário/restaurante.
// IMPORTANTE: Cole as respostas do Copilot como comentários quando ele explicar cada classe/método solicitado pelo professor.

/* Exemplos de prompts que você deve usar no Copilot Chat e colar as respostas como comentários:
// Copilot, me explique esta classe. O que é um 'constructor'?
// Copilot, por que este método 'adicionarPrato' é importante para um restaurante?
// Copilot, o que é 'this' neste contexto?
*/

// ----- Classes de POO focadas em Restaurante -----
class Prato {
  constructor({ id = null, nome, preco, categoria = 'principal', disponivel = true }) {
    this.id = id || Prato.generateId();
    this.nome = nome;
    this.preco = Number(preco) || 0;
    this.categoria = categoria;
    this.disponivel = Boolean(disponivel);
  }

  atualizarPreco(novoPreco) {
    this.preco = Number(novoPreco);
  }

  toggleDisponibilidade() {
    this.disponivel = !this.disponivel;
  }

  formatar() {
    return `${this.nome} — R$ ${this.preco.toFixed(2)}`;
  }

  static generateId() {
    return 'p_' + Math.random().toString(36).slice(2, 9);
  }
}

// Copilot, explique a classe Prato: o que faz o constructor e por que gerar um id é útil?

class Menu {
  constructor() {
    this.pratos = [];
  }

  adicionarPrato(prato) {
    if (!(prato instanceof Prato)) throw new TypeError('esperado instancia de Prato');
    this.pratos.push(prato);
  }

  removerPratoPorId(id) {
    this.pratos = this.pratos.filter(p => p.id !== id);
  }

  buscarPorCategoria(categoria) {
    return this.pratos.filter(p => p.categoria === categoria && p.disponivel);
  }

  listarDisponiveis() {
    return this.pratos.filter(p => p.disponivel);
  }
}

// Copilot, por que o Menu deve validar instâncias de Prato antes de adicionar?

class Pedido {
  constructor({ id = null, clienteId, itens = [], status = 'pendente' }) {
    this.id = id || Pedido.generateId();
    this.clienteId = clienteId;
    // itens: [{ pratoId, quantidade, precoUnit }]
    this.itens = itemsNormalize(itens);
    this.status = status; // pendente | preparando | pronto | entregue | cancelado
    this.criadoEm = new Date();
  }

  adicionarItem(prato, quantidade = 1) {
    const existente = this.itens.find(i => i.pratoId === prato.id);
    if (existente) existente.quantidade += quantidade;
    else this.itens.push({ pratoId: prato.id, quantidade, precoUnit: prato.preco });
  }

  calcularTotal() {
    return this.itens.reduce((s, i) => s + i.precoUnit * i.quantidade, 0);
  }

  static generateId() {
    return 'o_' + Math.random().toString(36).slice(2, 9);
  }
}

function itemsNormalize(itens){
  return (itens || []).map(i => ({ pratoId: i.pratoId, quantidade: Number(i.quantidade) || 1, precoUnit: Number(i.precoUnit) || 0 }));
}

class Cliente {
  constructor({ id = null, nome, email, telefone = '' }){
    this.id = id || Cliente.generateId();
    this.nome = nome;
    this.email = email;
    this.telefone = telefone;
    this.criadoEm = new Date();
  }

  static generateId(){
    return 'c_' + Math.random().toString(36).slice(2,9);
  }
}

// Copilot, explique a diferença entre Pedido e Cliente e quando usar cada um.

class Restaurante {
  constructor({ id = null, nome, endereco = '', cardapio = null }){
    this.id = id || Restaurante.generateId();
    this.nome = nome;
    this.endereco = endereco;
    this.menu = cardapio instanceof Menu ? cardapio : new Menu();
    this.pedidos = [];
  }

  adicionarPratoAoMenu(prato) {
    this.menu.adicionarPrato(prato);
  }

  criarPedido(pedido){
    if (!(pedido instanceof Pedido)) throw new TypeError('esperado instancia de Pedido');
    this.pedidos.push(pedido);
  }

  listarPedidosPorStatus(status){
    return this.pedidos.filter(p => p.status === status);
  }

  static generateId(){
    return 'r_' + Math.random().toString(36).slice(2,9);
  }
}

// Copilot, explique as responsabilidades da classe Restaurante neste domínio.

// ----- Código de interação do formulário (UX/UI simples) -----
const form = document.getElementById('registration-form');
const feedback = document.getElementById('feedback');

// Validação simples e envio
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  feedback.textContent = '';

  const data = new FormData(form);
  const payload = Object.fromEntries(data.entries());

  // validação básica
  if (payload.password !== payload.confirm) {
    feedback.textContent = 'As senhas não conferem.';
    return;
  }

  // mostrar loading
  const submitBtn = document.getElementById('submit');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Enviando...';

  try {
    // Tenta enviar para a rota server-side (/api/createUser). Se não configurado, cai para simulação.
    const apiUrl = '/api/createUser';
    let usedApi = false;
    try {
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: payload.name, email: payload.email, role: payload.role })
      });

      const json = await resp.json();
      if (resp.ok) {
        feedback.textContent = 'Conta criada com sucesso.';
        usedApi = true;
      } else {
        console.warn('API createUser respondeu com erro:', json);
      }
    } catch (err) {
      // falha ao chamar a API (provavelmente não configurada localmente) — continuar com demo
      console.warn('Falha ao chamar /api/createUser — usando fallback local', err);
    }

    if (!usedApi) {
      // Simulação de processamento local
      await new Promise(r => setTimeout(r, 700));
      if (payload.role === 'restaurante') {
        const rest = new Restaurante({ nome: payload.name, endereco: payload.email });
        console.log('Restaurante criado (demo):', rest);
      }
      feedback.textContent = 'Conta criada com sucesso (demo).';
    }

    form.reset();
  } catch (err) {
    console.error(err);
    feedback.textContent = 'Erro ao criar conta. Veja o console.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Criar conta';
  }
});

// Nota: o botão de demonstração foi removido por solicitação.

// Exportar instâncias de exemplo (útil para testes manuais)
const exemploPrato1 = new Prato({ nome: 'Lasanha da Casa', preco: 29.9, categoria: 'principal' });
const exemploPrato2 = new Prato({ nome: 'Salada Verde', preco: 12.5, categoria: 'entrada' });

const restauranteDemo = new Restaurante({ nome: 'Cantina do Dev', endereco: 'Rua 42, 100' });
restauranteDemo.adicionarPratoAoMenu(exemploPrato1);
restauranteDemo.adicionarPratoAoMenu(exemploPrato2);

// Fim de arquivo — cole aqui as explicações que o Copilot devolver quando você pedir.
// // Copilot, explique: ...
