# Creative In Progress

Uma app que transforma o desejo de criar numa prática mais regular. A partir dos interesses, materiais disponíveis e tempo de cada pessoa, a IA propõe atividades criativas personalizadas, que podem ser documentadas num diário pessoal.

**Ver online:** <https://creative-in-progress.netlify.app/>

## Pitch e motion

- **Pitch (30 s):** \[Adicionar link depois]
- **Motion da app:** \[Adicionar link depois]

## O problema

É fácil querer ser mais criativo e, ainda assim, não saber por onde começar. A falta de ideias, tempo ou orientação pode tornar difícil transformar essa intenção num hábito.

A app procura reduzir essa barreira com propostas concretas, adaptadas ao perfil e aos recursos de cada pessoa, sem determinar qual deve ser o resultado final.

## Como funciona

1. **Input:** A pessoa cria um perfil com os seus interesses, referências, objetivos, materiais e ferramentas disponíveis, além do tempo que tem para cada sessão.
2. **IA:** O perfil e um resumo de atividades recentes são enviados para o Gemini, que gera uma atividade estruturada e personalizada. 
3. **Output:** A app apresenta o objetivo, os materiais, a duração e os passos sugeridos. Depois de criar, a pessoa pode carregar uma fotografia e adicionar uma reflexão ao seu Creative Journal.

## Stack e decisões técnicas

- **Frontend:** HTML, CSS e JavaScript modular, sem framework.
- **IA:** Google Gemini API, chamada através de Netlify Functions. A chave fica no ambiente de servidor e não é exposta ao browser.
- **Persistência:** IndexedDB guarda o perfil, as atividades e o diário localmente. As fotografias são guardadas no dispositivo, não enviadas para armazenamento remoto.
- **Deploy:** Netlify, com funções serverless para a comunicação com a API de IA.

A arquitectura é *local-first*: não existem contas de utilizador, sincronização ou armazenamento na cloud nesta versão. A geração de atividades depende de ligação à internet e do serviço Gemini.

## Como correr localmente

1. Clonar o repositório:

   `git clone https://github.com/camilawaz/creative-in-progress.git`
2. Entrar na pasta do projecto:

   `cd creative-in-progress`
3. Instalar a [Netlify CLI](https://docs.netlify.com/cli/get-started/):

   `npm install -g netlify-cli`
4. Criar um ficheiro `.env` na raiz do projecto e definir a variável:

   `GEMINI_API_KEY=...`
5. Iniciar a aplicação:

   `netlify dev`

A aplicação fica disponível no endereço local indicado pela CLI. Não colocar a chave no código do frontend nem fazer commit do ficheiro `.env`.

## Testes e próximos passos

A aplicação inclui um perfil de teste e atalhos para facilitar a validação do onboarding. A qualidade das atividades deve ser avaliada quanto à personalização, adequação dos materiais e duração, clareza das instruções e variedade.

## Autor

Criado por [Camila Waz](https://github.com/camilawaz), Senior Product Designer.


## AI-generated demo Journal entries

The testing profile can populate the Journal with three demo entries based on the archived seeded activities. Each entry receives a generated visual reference and a short AI-written reflection. The entries are stored locally in IndexedDB and labelled as AI demos; they are removed when a real onboarding profile is completed.

The feature uses the existing `GEMINI_API_KEY` server-side environment variable. Image generation uses Gemini Nano Banana 2.1 through the Interactions API. No API key is exposed to the browser.
