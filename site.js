// Informe DDI, DDD e número, somente dígitos. Vazio abre o seletor de contatos.
const numero = "";
const $=s=>document.querySelector(s);
function menu(open){$('#nav').classList.toggle('show',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('show'));
$('#nav').onclick=()=>menu(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('show')){menu(false);$('#menu').focus()}});
$('#tema').onclick=()=>{
 const light=document.documentElement.dataset.theme!=='light';
 document.documentElement.dataset.theme=light?'light':'dark';
 $('#tema').setAttribute('aria-pressed',light);
 const modo=light?'light':'dark';
 document.querySelectorAll('.brand img').forEach(img=>img.src='logo-'+modo+'.svg');
 $('.hero img').src='arte-'+modo+'.svg';
};
function resetMessage(){$('#resumo').textContent='';$('#whats').hidden=true}
document.querySelectorAll('[data-service]').forEach(a=>a.onclick=()=>{$('#assunto').selectedIndex=+a.dataset.service;resetMessage()});
$('form').oninput=resetMessage;
$('form').onsubmit=e=>{
 e.preventDefault();
 if(!$('#texto').value.trim()){$('#resumo').textContent='Escreva uma breve mensagem.';return}
 let msg='Olá, Roque! Gostaria de conversar sobre '+$('#assunto').value+'. '+$('#texto').value.trim();
 $('#resumo').textContent=msg+(numero?'':'\n\nPrévia sem número configurado. Selecione o contato no WhatsApp.');
 $('#whats').href='https://wa.me/'+numero+'?text='+encodeURIComponent(msg);
 $('#whats').hidden=false;
};
