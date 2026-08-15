const $ = s => document.querySelector(s);
const content = $("#content");
const state = {
  page: "dashboard",
  clients: JSON.parse(localStorage.getItem("pt_clients") || "null") || [
    {id:1,nome:"PARAÍSO NÁCILA TEIXEIRA",documento:"Cliente 001",anydesk:"496168699",alias:"servidor",status:"Ativo"},
    {id:2,nome:"FREITAS & ALINY TEIXEIRA DE FREITAS",documento:"Cliente 002",anydesk:"1696384846",alias:"servidor",status:"Ativo"},
    {id:3,nome:"AÇOUGUE E FERRAGEM LTDA",documento:"Cliente 003",anydesk:"1575330023",alias:"servidor",status:"Bloqueado"},
    {id:4,nome:"MERCADO CENTRAL",documento:"Cliente 004",anydesk:"123456789",alias:"caixa-01",status:"Ativo"}
  ],
  chamados: JSON.parse(localStorage.getItem("pt_chamados") || "null") || [
    {id:101,cliente:"Mercado Central",assunto:"Computador do caixa",prioridade:"Alta",status:"Aberto",data:"15/08/2026"},
    {id:102,cliente:"Açougue e Ferragem LTDA",assunto:"Atualização do sistema",prioridade:"Normal",status:"Em andamento",data:"14/08/2026"}
  ],
  certificados: JSON.parse(localStorage.getItem("pt_certificados") || "null") || [
    {id:201,cliente:"Mercado Central",tipo:"A1",validade:"30/11/2026",status:"Válido"},
    {id:202,cliente:"Paraíso Nácila Teixeira",tipo:"A3",validade:"20/09/2026",status:"Válido"}
  ]
};

const pages = {
  dashboard:["Dashboard","Visão geral do portal"],
  anydesk:["AnyDesk","Gerencie os acessos remotos dos clientes"],
  chamados:["Chamados","Acompanhe solicitações e atendimentos"],
  certificados:["Certificados","Controle os certificados digitais"],
  bloqueados:["Bloqueados","Clientes e equipamentos bloqueados"],
  integrador:["Integrador","Gerencie integrações e conexões"],
  clientes:["Clientes","Cadastro e gerenciamento de clientes"],
  usuarios:["Usuários","Controle de acesso ao portal"]
};

function save(){
  localStorage.setItem("pt_clients",JSON.stringify(state.clients));
  localStorage.setItem("pt_chamados",JSON.stringify(state.chamados));
  localStorage.setItem("pt_certificados",JSON.stringify(state.certificados));
}
function toast(msg){
  const t=$("#toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(window.toastTimer); window.toastTimer=setTimeout(()=>t.classList.remove("show"),2200);
}
function badge(v){
  const x=v.toLowerCase();
  let c=x.includes("bloq")||x.includes("atras")||x.includes("alta")?"red":x.includes("andamento")||x.includes("pend")||x.includes("normal")?"yellow":x.includes("ativo")||x.includes("válido")||x.includes("aberto")?"green":"blue";
  return `<span class="badge ${c}">${v}</span>`;
}
function copyText(text){navigator.clipboard?.writeText(text);toast("Copiado para a área de transferência");}

function render(){
  $("#pageTitle").textContent=pages[state.page][0];
  $("#pageSubtitle").textContent=pages[state.page][1];
  document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===state.page));
  if(state.page==="dashboard") renderDashboard();
  if(state.page==="anydesk") renderAnyDesk();
  if(state.page==="chamados") renderChamados();
  if(state.page==="certificados") renderCertificados();
  if(state.page==="bloqueados") renderBloqueados();
  if(state.page==="integrador") renderIntegrador();
  if(state.page==="clientes") renderClientes();
  if(state.page==="usuarios") renderUsuarios();
}
function renderDashboard(){
  const ativos=state.clients.filter(x=>x.status==="Ativo").length;
  const bloqueados=state.clients.filter(x=>x.status==="Bloqueado").length;
  const abertos=state.chamados.filter(x=>x.status==="Aberto").length;
  content.innerHTML=`
    <div class="grid stats">
      <div class="stat"><div class="label">Clientes</div><div class="value">${state.clients.length}</div><div class="trend">Cadastros no portal</div></div>
      <div class="stat"><div class="label">AnyDesk ativos</div><div class="value">${ativos}</div><div class="trend">Acessos disponíveis</div></div>
      <div class="stat"><div class="label">Chamados abertos</div><div class="value">${abertos}</div><div class="trend">Precisam de atenção</div></div>
      <div class="stat"><div class="label">Bloqueados</div><div class="value">${bloqueados}</div><div class="trend">Equipamentos/clientes</div></div>
    </div>
    <div class="grid quick" style="margin-top:18px">
      <button class="panel" onclick="openForm('client')"><b>＋ Novo cliente</b><br><span class="muted">Cadastrar cliente e AnyDesk</span></button>
      <button class="panel" onclick="openForm('chamado')"><b>＋ Novo chamado</b><br><span class="muted">Registrar atendimento</span></button>
      <button class="panel" onclick="openForm('certificado')"><b>＋ Certificado</b><br><span class="muted">Adicionar certificado</span></button>
    </div>
    <div class="panel" style="margin-top:18px">
      <div class="panel-head"><h3>Atividade recente</h3><button class="secondary" onclick="navigate('chamados')">Ver chamados</button></div>
      <div class="activity">
        ${state.chamados.slice(0,5).map(c=>`<div class="activity-item"><b>${c.cliente}</b><div class="muted">${c.assunto} · ${c.data} · ${badge(c.status)}</div></div>`).join("")}
      </div>
    </div>`;
}
function toolbar(placeholder,buttonText,onclick,selectHtml=""){
  return `<div class="toolbar"><div class="search"><span>⌕</span><input id="search" placeholder="${placeholder}"></div>${selectHtml}<button class="primary" onclick="${onclick}">＋ ${buttonText}</button></div>`;
}
function renderAnyDesk(){
  content.innerHTML=`<div class="panel">${toolbar("Pesquisar cliente, ID ou alias...","Novo acesso","openForm('client')",`<select id="statusFilter" class="select"><option>Todos</option><option>Ativo</option><option>Bloqueado</option></select>`)}<div id="clientCards" class="grid cards"></div></div>`;
  const draw=()=>{const q=($("#search")?.value||"").toLowerCase(), f=$("#statusFilter")?.value||"Todos"; const arr=state.clients.filter(c=>(f==="Todos"||c.status===f)&&`${c.nome} ${c.anydesk} ${c.alias}`.toLowerCase().includes(q)); $("#clientCards").innerHTML=arr.length?arr.map(c=>`
    <div class="client-card"><div class="client-head"><div><div class="client-name">${c.nome}</div><div class="muted">${c.documento}</div></div>${badge(c.status)}</div>
    <div class="info-box"><div><small class="muted">ID AnyDesk</small><br><b>${c.anydesk}</b></div><button class="copy" onclick="copyText('${c.anydesk}')">📋</button></div>
    <div class="info-box"><div><small class="muted">Alias</small><br><b>${c.alias}</b></div><button class="copy" onclick="copyText('${c.alias}')">📋</button></div>
    <div class="actions" style="margin-top:14px"><button class="action-btn" onclick="editClient(${c.id})">✎ Editar</button><button class="danger-btn" onclick="deleteClient(${c.id})">Excluir</button></div></div>`).join(""):`<div class="empty">Nenhum acesso encontrado.</div>`};
  $("#search").addEventListener("input",draw); $("#statusFilter").addEventListener("change",draw); draw();
}
function renderClientes(){
  content.innerHTML=`<div class="panel">${toolbar("Pesquisar cliente...","Novo cliente","openForm('client')")}<div class="table-wrap"><table class="table"><thead><tr><th>Cliente</th><th>Documento</th><th>AnyDesk</th><th>Status</th><th>Ações</th></tr></thead><tbody id="clientRows"></tbody></table></div></div>`;
  const draw=()=>{const q=($("#search").value||"").toLowerCase();$("#clientRows").innerHTML=state.clients.filter(c=>`${c.nome} ${c.documento} ${c.anydesk}`.toLowerCase().includes(q)).map(c=>`<tr><td><b>${c.nome}</b></td><td>${c.documento}</td><td>${c.anydesk}</td><td>${badge(c.status)}</td><td><div class="actions"><button class="action-btn" onclick="editClient(${c.id})">Editar</button><button class="danger-btn" onclick="deleteClient(${c.id})">Excluir</button></div></td></tr>`).join("")};$("#search").addEventListener("input",draw);draw();
}
function renderChamados(){
  content.innerHTML=`<div class="panel">${toolbar("Pesquisar chamado, cliente ou assunto...","Novo chamado","openForm('chamado')",`<select id="callFilter" class="select"><option>Todos</option><option>Aberto</option><option>Em andamento</option><option>Fechado</option></select>`)}<div class="table-wrap"><table class="table"><thead><tr><th>Cliente</th><th>Assunto</th><th>Prioridade</th><th>Status</th><th>Data</th><th>Ações</th></tr></thead><tbody id="callRows"></tbody></table></div></div>`;
  const draw=()=>{const q=($("#search").value||"").toLowerCase(),f=$("#callFilter").value;$("#callRows").innerHTML=state.chamados.filter(c=>(f==="Todos"||c.status===f)&&`${c.cliente} ${c.assunto}`.toLowerCase().includes(q)).map(c=>`<tr><td><b>${c.cliente}</b></td><td>${c.assunto}</td><td>${badge(c.prioridade)}</td><td>${badge(c.status)}</td><td>${c.data}</td><td><button class="danger-btn" onclick="deleteItem('chamados',${c.id})">Excluir</button></td></tr>`).join("")};$("#search").addEventListener("input",draw);$("#callFilter").addEventListener("change",draw);draw();
}
function renderCertificados(){
  content.innerHTML=`<div class="panel">${toolbar("Pesquisar certificado ou cliente...","Novo certificado","openForm('certificado')")}<div class="table-wrap"><table class="table"><thead><tr><th>Cliente</th><th>Tipo</th><th>Validade</th><th>Status</th><th>Ações</th></tr></thead><tbody>${state.certificados.map(c=>`<tr><td><b>${c.cliente}</b></td><td>${c.tipo}</td><td>${c.validade}</td><td>${badge(c.status)}</td><td><button class="danger-btn" onclick="deleteItem('certificados',${c.id})">Excluir</button></td></tr>`).join("")}</tbody></table></div></div>`;
}
function renderBloqueados(){
  const arr=state.clients.filter(c=>c.status==="Bloqueado");
  content.innerHTML=`<div class="panel"><div class="panel-head"><h3>Clientes bloqueados</h3><span class="muted">${arr.length} registro(s)</span></div>${arr.length?`<div class="table-wrap"><table class="table"><thead><tr><th>Cliente</th><th>AnyDesk</th><th>Status</th><th>Ação</th></tr></thead><tbody>${arr.map(c=>`<tr><td>${c.nome}</td><td>${c.anydesk}</td><td>${badge(c.status)}</td><td><button class="action-btn" onclick="unblock(${c.id})">Desbloquear</button></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty">Não há clientes bloqueados.</div>`}</div>`;
}
function renderIntegrador(){
  content.innerHTML=`<div class="grid cards">
    <div class="panel"><h3>Conexão com servidor</h3><p class="muted">Status da integração</p><p>${badge("Conectado")}</p><button class="primary" onclick="toast('Conexão testada com sucesso')">Testar conexão</button></div>
    <div class="panel"><h3>Sincronização</h3><p class="muted">Última sincronização</p><h2>15/08/2026 11:20</h2><button class="secondary" onclick="toast('Sincronização iniciada')">Sincronizar agora</button></div>
    <div class="panel"><h3>API</h3><p class="muted">Endpoint configurado</p><div class="info-box"><b>Servidor local</b><button class="copy" onclick="copyText('https://seu-servidor/api')">📋</button></div></div>
  </div>`;
}
function renderUsuarios(){
  content.innerHTML=`<div class="panel"><div class="panel-head"><h3>Usuários do portal</h3><button class="primary" onclick="openForm('usuario')">＋ Novo usuário</button></div><div class="table-wrap"><table class="table"><thead><tr><th>Usuário</th><th>Perfil</th><th>Status</th></tr></thead><tbody><tr><td><b>admin</b></td><td>Administrador</td><td>${badge("Ativo")}</td></tr><tr><td><b>tecnico</b></td><td>Técnico</td><td>${badge("Ativo")}</td></tr></tbody></table></div></div>`;
}
function openForm(type, edit=null){
  let title="",html="";
  if(type==="client"){title=edit?"Editar cliente":"Novo cliente";html=`<div class="form-grid">
    <div class="field full"><label>Nome do cliente</label><input name="nome" required value="${edit?.nome||""}"></div>
    <div class="field"><label>Documento / código</label><input name="documento" value="${edit?.documento||""}"></div>
    <div class="field"><label>ID AnyDesk</label><input name="anydesk" required value="${edit?.anydesk||""}"></div>
    <div class="field"><label>Alias</label><input name="alias" value="${edit?.alias||""}"></div>
    <div class="field"><label>Status</label><select name="status"><option ${edit?.status==="Ativo"?"selected":""}>Ativo</option><option ${edit?.status==="Bloqueado"?"selected":""}>Bloqueado</option></select></div>
  </div><div class="modal-actions"><button type="button" class="secondary" onclick="closeModal()">Cancelar</button><button class="primary">Salvar</button></div>`;}
  if(type==="chamado"){title="Novo chamado";html=`<div class="form-grid"><div class="field full"><label>Cliente</label><input name="cliente" required></div><div class="field full"><label>Assunto</label><input name="assunto" required></div><div class="field"><label>Prioridade</label><select name="prioridade"><option>Normal</option><option>Alta</option><option>Baixa</option></select></div><div class="field"><label>Status</label><select name="status"><option>Aberto</option><option>Em andamento</option><option>Fechado</option></select></div></div><div class="modal-actions"><button type="button" class="secondary" onclick="closeModal()">Cancelar</button><button class="primary">Salvar</button></div>`;}
  if(type==="certificado"){title="Novo certificado";html=`<div class="form-grid"><div class="field full"><label>Cliente</label><input name="cliente" required></div><div class="field"><label>Tipo</label><select name="tipo"><option>A1</option><option>A3</option><option>Outro</option></select></div><div class="field"><label>Validade</label><input name="validade" placeholder="DD/MM/AAAA" required></div></div><div class="modal-actions"><button type="button" class="secondary" onclick="closeModal()">Cancelar</button><button class="primary">Salvar</button></div>`;}
  if(type==="usuario"){title="Novo usuário";html=`<div class="form-grid"><div class="field"><label>Usuário</label><input name="usuario" required></div><div class="field"><label>Perfil</label><select name="perfil"><option>Técnico</option><option>Administrador</option></select></div><div class="field full"><label>Senha</label><input name="senha" type="password" required></div></div><div class="modal-actions"><button type="button" class="secondary" onclick="closeModal()">Cancelar</button><button class="primary">Salvar</button></div>`;}
  $("#modalTitle").textContent=title; $("#modalForm").innerHTML=html; $("#modal").classList.remove("hidden");
  $("#modalForm").onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries()); if(type==="client"){if(edit)Object.assign(edit,d);else state.clients.push({id:Date.now(),...d});} if(type==="chamado")state.chamados.unshift({id:Date.now(),...d,data:new Date().toLocaleDateString("pt-BR")});if(type==="certificado")state.certificados.push({id:Date.now(),...d,status:"Válido"});save();closeModal();render();toast("Cadastro salvo com sucesso");};
}
function closeModal(){$("#modal").classList.add("hidden")}
function editClient(id){const c=state.clients.find(x=>x.id===id);openForm("client",c)}
function deleteClient(id){if(confirm("Excluir este cliente?")){state.clients=state.clients.filter(x=>x.id!==id);save();render();toast("Cliente excluído")}}
function unblock(id){const c=state.clients.find(x=>x.id===id);if(c)c.status="Ativo";save();render();toast("Cliente desbloqueado")}
function deleteItem(collection,id){if(confirm("Excluir este registro?")){state[collection]=state[collection].filter(x=>x.id!==id);save();render();toast("Registro excluído")}}
function navigate(page){state.page=page;render();$("#sidebar").classList.remove("open")}
document.querySelectorAll(".nav-item[data-page]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.page)));
$("#modalClose").onclick=closeModal;
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
$("#logoutBtn").onclick=()=>{sessionStorage.removeItem("pt_login");location.reload()};
$("#themeBtn").onclick=()=>{document.body.classList.toggle("dark");localStorage.setItem("pt_dark",document.body.classList.contains("dark"))};
$("#notificationBtn").onclick=()=>toast("Você não possui novas notificações");
$("#loginForm").onsubmit=e=>{e.preventDefault();if($("#loginUser").value==="admin"&&$("#loginPass").value==="1234"){sessionStorage.setItem("pt_login","1");$("#loginScreen").classList.add("hidden");$("#app").classList.remove("hidden");render()}else toast("Usuário ou senha inválidos")};
if(sessionStorage.getItem("pt_login")){$("#loginScreen").classList.add("hidden");$("#app").classList.remove("hidden")}
if(localStorage.getItem("pt_dark")==="true")document.body.classList.add("dark");
render();
