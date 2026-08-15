
/*
  Integração com Supabase — exemplo mínimo.
  Este arquivo é uma base para substituir o armazenamento local pelo banco online.

  1) Inclua antes deste arquivo no index.html:
     <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
     <script src="supabase-config.js"></script>

  2) Depois:
     const supabaseClient = supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);

  Login:
     const { data, error } = await supabaseClient.auth.signInWithPassword({
       email, password
     });

  Ler clientes:
     const { data, error } = await supabaseClient.from("clients").select("*").order("created_at");

  Inserir cliente:
     const { data, error } = await supabaseClient.from("clients").insert({
       nome, documento, anydesk, alias, status: "Ativo"
     }).select();

  Atualizar:
     await supabaseClient.from("clients").update({ status: "Bloqueado" }).eq("id", id);

  Excluir:
     await supabaseClient.from("clients").delete().eq("id", id);

  Assim, o computador e o celular consultam o mesmo banco online.
*/
