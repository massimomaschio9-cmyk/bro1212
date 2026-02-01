// Gestione Socket.IO lato client
const socket=io();let roomCode=null;let isHost=false;let myName=null;const players={};
document.getElementById('createBtn').onclick=()=>{
const name=document.getElementById('nameInput').value||'utente';
socket.emit('createRoom',name,code=>{roomCode=code;myName=name;isHost=true;document.getElementById('startBtn').style.display='block';alert('Stanza creata: '+code);});
};
document.getElementById('joinBtn').onclick=()=>{
const code=document.getElementById('roomInput').value.trim();
const name=document.getElementById('nameInput').value||'utente';
socket.emit('joinRoom',code,name,res=>{if(res.error)return alert(res.error);roomCode=code;myName=res.name;});
};
document.getElementById('startBtn').onclick=()=>{if(isHost && roomCode) socket.emit('startGame',roomCode);};
socket.on('updateUsers',users=>{document.getElementById('users').innerHTML='<b>Utenti:</b><br>'+users.map(u=>u.name).join('<br>');});
socket.on('gameStarted',state=>{document.getElementById('lobby').style.display='none';document.getElementById('game').style.display='block';for(let id in state)players[id]=state[id];draw();});
socket.on('updatePlayers',state=>{for(let id in state)players[id]=state[id];});
document.addEventListener('keydown',e=>{if(roomCode) socket.emit('playerMove',{roomCode,key:e.key});});
