
# Portal do Técnico — versão para computador + celular + nuvem

A versão atual já é responsiva e pode ser instalada no celular como aplicativo (PWA).
Para que os mesmos dados apareçam no computador e no celular, é necessário usar um
banco de dados online. A opção recomendada para este projeto é o Supabase.

## O que será sincronizado na versão em nuvem

- Clientes
- IDs/aliases AnyDesk
- Chamados
- Certificados
- Usuários e autenticação

## Como preparar o banco

1. Crie um projeto no Supabase.
2. Abra o SQL Editor.
3. Cole o conteúdo de `supabase_schema.sql`.
4. Execute o SQL.
5. No projeto, copie:
   - Project URL
   - Publishable/Anon key
6. Coloque esses dois valores no arquivo `supabase-config.js`.
7. Publique a pasta em uma hospedagem HTTPS.

## Importante

Nunca coloque a `service_role` key no JavaScript do navegador. Para o site,
use somente a chave pública (publishable/anon) com RLS habilitado.

## Instalação no celular

Depois que o site estiver publicado em HTTPS:
- Android/Chrome: menu do navegador → "Instalar aplicativo" ou "Adicionar à tela inicial".
- iPhone/Safari: Compartilhar → "Adicionar à Tela de Início".

Assim o Portal Técnico aparece como um aplicativo no celular, mas continua sendo
o mesmo sistema usado no computador.

## Login

A versão online deve usar o Auth do Supabase em vez de usuário/senha gravados
no JavaScript. O primeiro usuário administrador pode ser criado no painel de
Authentication do Supabase.
