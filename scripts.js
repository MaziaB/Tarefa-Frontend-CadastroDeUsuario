// Seleção dos elementos do formulário
const formulario = document.getElementById('form-cadastro');
const campoCep = document.getElementById('cep');
const campoRua = document.getElementById('rua');
const campoNumero = document.getElementById('numero');
const campoBairro = document.getElementById('bairro');
const campoCidade = document.getElementById('cidade');
const campoEstado = document.getElementById('estado');

const mensagemCep = document.getElementById('mensagem-cep');
const mensagemSucesso = document.getElementById('mensagem-sucesso');
const botaoLimpar = document.getElementById('btn-limpar');

// Chave usada no localStorage
const CHAVE_STORAGE = 'cadastroUsuarioEndereco';

// Salva todos os valores atuais do formulário no localStorage
function salvarDadosNoStorage() {
    const dadosFormulario = {
        cep: campoCep.value,
        rua: campoRua.value,
        numero: campoNumero.value,
        bairro: campoBairro.value,
        cidade: campoCidade.value,
        estado: campoEstado.value
    };

    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(dadosFormulario));
}

// Restaura os dados do localStorage nos campos do formulário
function restaurarDadosDoStorage() {
    const dadosSalvos = localStorage.getItem(CHAVE_STORAGE);

    if (dadosSalvos) {
        const endereco = JSON.parse(dadosSalvos);

        campoCep.value = endereco.cep || '';
        campoRua.value = endereco.rua || '';
        campoNumero.value = endereco.numero || '';
        campoBairro.value = endereco.bairro || '';
        campoCidade.value = endereco.cidade || '';
        campoEstado.value = endereco.estado || '';
    }
}

// Busca o endereço na API do ViaCEP
async function buscarEnderecoPorCep(cep) {
    // Remove tudo que não for número
    const cepLimpo = cep.replace(/\D/g, '');
    mensagemCep.textContent = '';

    // Só faz a requisição se o CEP tiver exatamente 8 dígitos
    if (cepLimpo.length !== 8) {
        return;
    }

    try {
        const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        
        if (!resposta.ok) {
            throw new Error('Erro ao conectar com o ViaCEP.');
        }

        const dados = await resposta.json();

        // A API do ViaCEP retorna { erro: true } quando o CEP não existe
        if (dados.erro) {
            mensagemCep.textContent = 'CEP não encontrado.';
            return;
        }

        // Preenche automaticamente os campos com o retorno da API
        campoRua.value = dados.logradouro || '';
        campoBairro.value = dados.bairro || '';
        campoCidade.value = dados.localidade || '';
        campoEstado.value = dados.uf || '';

        // Salva os novos dados preenchidos automaticamente
        salvarDadosNoStorage();

        // Move o foco para o campo de número para agilizar o preenchimento
        campoNumero.focus();

    } catch (erro) {
        mensagemCep.textContent = 'Não foi possível buscar o CEP. Tente novamente.';
        console.error('Erro na busca de CEP:', erro);
    }
}

// Limpa o formulário e remove os dados do localStorage
function limparFormulario() {
    formulario.reset();
    localStorage.removeItem(CHAVE_STORAGE);
    mensagemCep.textContent = '';
    mensagemSucesso.textContent = '';
}

// --- EVENT LISTENERS ---

// 1. Ao carregar a página, restaura os dados salvos
document.addEventListener('DOMContentLoaded', restaurarDadosDoStorage);

// 2. Ao digitar ou sair do campo de CEP, busca na API quando tiver 8 dígitos
campoCep.addEventListener('input', () => {
    const cepLimpo = campoCep.value.replace(/\D/g, '');
    salvarDadosNoStorage();

    if (cepLimpo.length === 8) {
        buscarEnderecoPorCep(cepLimpo);
    }
});

// 3. Salva no localStorage conforme o usuário digita em qualquer campo
formulario.addEventListener('input', salvarDadosNoStorage);

// 4. Evento ao submeter o formulário
formulario.addEventListener('submit', (evento) => {
    evento.preventDefault(); // Evita o recarregamento padrão da página
    salvarDadosNoStorage();
    mensagemSucesso.textContent = 'Cadastro salvo com sucesso!';

    setTimeout(() => {
        mensagemSucesso.textContent = '';
    }, 3000);
});

// 5. Botão para limpar o formulário e o storage
botaoLimpar.addEventListener('click', limparFormulario);