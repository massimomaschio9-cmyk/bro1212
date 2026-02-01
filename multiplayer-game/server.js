const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

const PORT = process.env.PORT || 3000;
let rooms = {};

io.on('connection', socket=>{
    console.log('Nuovo utente:', socket.id);

    socket.on('createRoom',(name,callback)=>{
        const code = Math.random().toString(36).substring(2,7).toUpperCase();
        rooms[code]={hostId:socket.id, users:[{id:socket.id,name}], started:false, playersState:{}};
        socket.join(code);
        callback(code);
        io.to(code).emit('updateUsers', rooms[code].users);
    });

    socket.on('joinRoom',(code,name,callback)=>{
        const room=rooms[code];
        if(!room) return callback({error:'Stanza non esiste'});
        if(room.users.length>=12) return callback({error:'Stanza piena'});
        let uniqueName=name;
        let i=1;
        while(room.users.map(u=>u.name).includes(uniqueName)){i++; uniqueName=name+i;}
        room.users.push({id:socket.id,name:uniqueName});
        socket.join(code);
        callback({success:true,name:uniqueName});
        io.to(code).emit('updateUsers',room.users);
    });

    socket.on('startGame',code=>{
        const room=rooms[code];
        if(!room || socket.id!==room.hostId) return;
        room.started=true;
        room.playersState={};
        room.users.forEach(u=>{
            room.playersState[u.id]={
                x:100+Math.random()*600,
                y:500,
                width:40,
                height:60,
                color:['red','blue','green','yellow','purple','orange'][Math.floor(Math.random()*6)],
                alive:true,
                score:0
            };
        });
        io.to(code).emit('gameStarted',room.playersState);
    });

    socket.on('playerMove',({roomCode,key})=>{
        const room=rooms[roomCode];
        if(!room||!room.started) return;
        const p=room.playersState[socket.id];
        if(!p||!p.alive) return;
        if(key==='ArrowUp' && p.y>0) p.y-=10;
        if(key==='ArrowDown' && p.y+p.height<600) p.y+=10;
        if(key==='ArrowLeft' && p.x>0) p.x-=10;
        if(key==='ArrowRight' && p.x+p.width<800) p.x+=10;
        io.to(roomCode).emit('updatePlayers',room.playersState);
    });

    socket.on('disconnect',()=>{
        for(let code in rooms){
            const room=rooms[code];
            const idx=room.users.findIndex(u=>u.id===socket.id);
            if(idx!==-1){
                room.users.splice(idx,1);
                if(room.hostId===socket.id && room.users.length>0) room.hostId=room.users[0].id;
                io.to(code).emit('updateUsers',room.users);
                if(room.users.length===0) delete rooms[code];
            }
        }
    });
});

server.listen(PORT,()=>console.log('Server avviato su http://localhost:'+PORT));
