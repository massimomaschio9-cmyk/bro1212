// Canvas multiplayer semplice
const canvas=document.getElementById('gameCanvas');const ctx=canvas.getContext('2d');
function draw(){
ctx.clearRect(0,0,canvas.width,canvas.height);
for(let id in players){
let p=players[id];
if(p.alive){ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,p.width,p.height);}
}
requestAnimationFrame(draw);
}
