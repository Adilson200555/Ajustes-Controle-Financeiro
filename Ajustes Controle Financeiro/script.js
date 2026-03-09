// Seleção de Elementos [cite: 43, 44, 102, 125, 126, 148]
const form = document.querySelector("#form");
const descrTransacaoInput = document.querySelector("#descricao");
const valorTransacaoInput = document.querySelector("#montante");
const tipoTransacaoSelect = document.querySelector("#tipo");
const transacoesUl = document.querySelector("#transacoes");
const balancoH1 = document.querySelector("#balanco");
const receitasP = document.querySelector("#din-positivo");
const despesasP = document.querySelector("#din-negativo");

const chave_transcoes_ls = "transacoes"; // [cite: 189]

// Persistência: Recuperar dados do Local Storage [cite: 191, 192]
let transacoesSalvas = JSON.parse(localStorage.getItem(chave_transcoes_ls)) || [];

// Adiciona Transação visualmente na lista [cite: 151]
function addTransacaoAoDOM(transacao) {
    const operador = transacao.valor >= 0 ? "" : "-"; // [cite: 153]
    const classeCSS = transacao.valor >= 0 ? "positivo" : "negativo"; // [cite: 155]
    const li = document.createElement("li"); // [cite: 158]

    li.classList.add(classeCSS); // [cite: 164]
    li.innerHTML = `
        ${transacao.descricao} <span>${operador}R$ ${Math.abs(transacao.valor).toFixed(2)}</span>
        <button class="delete-btn" onclick="deletaTransacao(${transacao.id})">X</button>
    `; // [cite: 166, 167]

    transacoesUl.append(li); // [cite: 171]
}

// Atualiza os valores do cabeçalho (Saldo, Receitas, Despesas)
function atualizaResumos() {
    const valores = transacoesSalvas.map(t => t.valor);
    
    const total = valores.reduce((acc, item) => (acc += item), 0).toFixed(2);
    const receita = valores.filter(v => v > 0).reduce((acc, v) => (acc += v), 0).toFixed(2);
    const despesa = Math.abs(valores.filter(v => v < 0).reduce((acc, v) => (acc += v), 0)).toFixed(2);

    balancoH1.innerHTML = `R$ ${total}`; // [cite: 115]
    receitasP.innerHTML = `+ R$ ${receita}`; // [cite: 139]
    despesasP.innerHTML = `- R$ ${despesa}`; // [cite: 139]
}

// Lógica de Envio do Formulário [cite: 55]
form.addEventListener("submit", (event) => {
    event.preventDefault(); // [cite: 55]

    const desc = descrTransacaoInput.value.trim(); // [cite: 57]
    let val = parseFloat(valorTransacaoInput.value.trim()); // [cite: 59, 92]

    if (desc === "" || isNaN(val)) {
        alert("Preencha a descrição e o valor!"); // [cite: 65]
        return;
    }

    // Ajusta sinal baseado no seletor de tipo
    if (tipoTransacaoSelect.value === "despesa") {
        val = -Math.abs(val);
    }

    // Melhoria: ID Incremental (0, 1, 2... N)
    const novoId = transacoesSalvas.length > 0 
        ? transacoesSalvas[transacoesSalvas.length - 1].id + 1 
        : 0;

    const transacao = { id: novoId, descricao: desc, valor: val }; // [cite: 86, 89, 92]

    transacoesSalvas.push(transacao); // [cite: 205]
    localStorage.setItem(chave_transcoes_ls, JSON.stringify(transacoesSalvas)); // [cite: 207]

    addTransacaoAoDOM(transacao);
    atualizaResumos();

    descrTransacaoInput.value = ""; // [cite: 72]
    valorTransacaoInput.value = ""; // [cite: 75]
});

// Melhoria: Exclusão Otimizada (Não recarrega todo o storage) [cite: 247]
function deletaTransacao(id) {
    // 1. Remove do array lógico
    transacoesSalvas = transacoesSalvas.filter(t => t.id !== id);
    
    // 2. Atualiza Local Storage [cite: 251]
    localStorage.setItem(chave_transcoes_ls, JSON.stringify(transacoesSalvas));

    // 3. Remove apenas o item específico do DOM (otimização)
    const btn = document.querySelector(`button[onclick="deletaTransacao(${id})"]`);
    if (btn) btn.parentElement.remove();

    // 4. Atualiza os resumos numéricos
    atualizaResumos();
}

// Inicialização da Carga de Dados [cite: 218, 240]
function init() {
    transacoesUl.innerHTML = "";
    transacoesSalvas.forEach(addTransacaoAoDOM);
    atualizaResumos();
}

init();