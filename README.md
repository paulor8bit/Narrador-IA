# 🎙️ Narrador IA - Otimizado

O **Narrador IA** é uma aplicação web moderna que transforma seus livros digitais (EPUB) ou arquivos de texto (TXT) em audiolivros de alta fidelidade. Utilizando a tecnologia de ponta do **Google Gemini 2.5 Flash TTS**, a ferramenta oferece uma narração natural em português com foco em eficiência de tokens e experiência do usuário.

---

## ✨ Funcionalidades

-   **📂 Suporte a Múltiplos Formatos:** Carregue arquivos `.epub` ou `.txt` diretamente no navegador.
-   **📖 Divisão por Capítulos:** Identifica automaticamente a estrutura de capítulos do seu EPUB para narrações organizadas.
-   **🚀 Otimização de Tokens:** Sistema inteligente de chunking (blocos de 5000 caracteres) que minimiza o consumo de tokens e reduz o custo/overhead da API.
-   **🎙️ Vozes Naturais:** Opções de vozes masculina (Puck) e feminina (Kore) otimizadas para o idioma português.
-   **🎧 Player Integrado & Download:** Ouça os capítulos processados diretamente na página ou baixe-os em formato `.wav` de alta qualidade (24kHz).
-   **🔒 Processamento Local:** O parsing dos arquivos é feito inteiramente no lado do cliente, garantindo privacidade.

---

## 🛠️ Tecnologias Utilizadas

-   **Frontend:** [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
-   **Estilização:** [Tailwind CSS](https://tailwindcss.com/)
-   **IA/TTS:** [Google Gemini API](https://ai.google.dev/) (@google/genai)
-   **Parsing de EPUB:** [JSZip](https://stuk.github.io/jszip/)
-   **Manipulação de Áudio:** Web Audio API (Conversão PCM para WAV)

---

## ⚙️ Como Funciona o Sistema

### 1. Parsing e Identificação
Ao fazer o upload de um EPUB, o sistema descompacta o arquivo e analisa o manifesto (`.opf`) para extrair o texto na ordem correta de leitura, separando-o por capítulos com base nas tags de cabeçalho e estrutura de arquivos interna.

### 2. Chunking Inteligente (Economia de Tokens)
Para evitar o consumo excessivo de tokens gerado pelo overhead de múltiplas chamadas de API, o texto de cada capítulo é dividido em blocos de até **5000 caracteres**. O sistema tenta quebrar o texto preferencialmente em quebras de parágrafo ou pontos finais, mantendo a cadência da narração.

### 3. Síntese e Decodificação
Cada bloco é enviado para o modelo `gemini-2.5-flash-preview-tts`. O retorno é um dado bruto em **PCM de 16-bits**. Nossa engine de áudio local converte esses bytes em `Float32`, concatena os blocos e gera um cabeçalho **WAV** válido para download e reprodução.

---

## 🚀 Instalação Local

Siga os passos abaixo para rodar o projeto em sua máquina:

### Pré-requisitos
-   [Node.js](https://nodejs.org/) (v18 ou superior)
-   Uma chave de API do Google AI Studio (Obtenha em: [aistudio.google.com](https://aistudio.google.com/))

### Passo a Passo

1.  **Clone o repositório:**
    ```bash
    git clone https://github.com/seu-usuario/narrador-ia.git
    cd narrador-ia
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Configure as variáveis de ambiente:**
    Crie um arquivo `.env` na raiz do projeto e adicione sua chave:
    ```env
    API_KEY=SUA_CHAVE_AQUI
    ```

4.  **Inicie o servidor de desenvolvimento:**
    ```bash
    npm run dev
    ```

5.  **Acesse no navegador:**
    Abra `http://localhost:3000` (ou a porta indicada no terminal).

---

