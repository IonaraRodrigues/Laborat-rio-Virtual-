const canvas = document.getElementById('canvasCircuito');
const ctx = canvas.getContext('2d');
const quadroMatematico = document.getElementById('quadro-matematico');

// Elementos DOM Controle
const selectModo = document.getElementById('tipo-associacao');
const sliderV = document.getElementById('slider-v');
const sliderR1 = document.getElementById('slider-r1');
const sliderR2 = document.getElementById('slider-r2');
const sliderR3 = document.getElementById('slider-r3');

const txtV = document.getElementById('txt-v');
const txtR1 = document.getElementById('txt-r1');
const txtR2 = document.getElementById('txt-r2');
const txtR3 = document.getElementById('txt-r3');
const valReq = document.getElementById('val-req');
const valITotal = document.getElementById('val-itotal');
const valStatus = document.getElementById('val-status');
const btnFalha = document.getElementById('btn-falha');

// Elementos Especiais de Acessibilidade
const anuncioAcessivel = document.getElementById('anuncio-acessivel');
const canvasFallback = document.getElementById('canvas-fallback');
const btnManual = document.getElementById('btn-manual');
const manualConteudo = document.getElementById('manual-conteudo');

let ultimoEstadoAnunciado = "";

// Mecânica do Manual Retrátil (CORRIGIDA)
btnManual.addEventListener('click', () => {
    let aberto = btnManual.getAttribute('aria-expanded') === 'true';
    btnManual.setAttribute('aria-expanded', !aberto);
    if (manualConteudo.style.maxHeight && manualConteudo.style.maxHeight !== "0px") {
        manualConteudo.style.maxHeight = "0px";
    } else {
        manualConteudo.style.maxHeight = manualConteudo.scrollHeight + "px";
    }
});

// Estado da bancada
let modo = 'SERIE', vFonte = 12, r1 = 100, r2 = 220, r3 = 330;
let r2DefeitoAberto = false;
let particles = Array.from({length: 45}, (_, i) => i * 20);

// Escutas de Eventos dos Sliders e Alertas de Voz Automatizados
selectModo.addEventListener('change', (e) => { 
    modo = e.target.value; 
    particles = Array.from({length: 45}, (_, i) => i * 20); 
    emitirAlertaVoz(`Topologia alterada para circuito em ${modo}.`);
});
sliderV.addEventListener('input', (e) => { vFonte = parseFloat(e.target.value); txtV.innerText = vFonte; sliderV.setAttribute('aria-valuenow', vFonte); });
sliderR1.addEventListener('input', (e) => { r1 = parseInt(e.target.value); txtR1.innerText = r1; });
sliderR2.addEventListener('input', (e) => { r2 = parseInt(e.target.value); txtR2.innerText = r2; });
sliderR3.addEventListener('input', (e) => { r3 = parseInt(e.target.value); txtR3.innerText = r3; });

btnFalha.addEventListener('click', () => {
    r2DefeitoAberto = !r2DefeitoAberto;
    btnFalha.className = r2DefeitoAberto ? "btn-defaito ativo" : "btn-defaito";
    btnFalha.innerText = r2DefeitoAberto ? "Remover Defeito: Normalizar" : "Injetar Defeito: Abrir R2";
    valStatus.innerText = r2DefeitoAberto ? "FALHA EM R2" : "Normal";
    valStatus.className = r2DefeitoAberto ? "badge badge-alert" : "badge badge-normal";
    
    if(r2DefeitoAberto) {
        emitirAlertaVoz("Atenção: Defeito injetado. O Resistor 2 abriu. A corrente de malha foi afetada.");
    } else {
        emitirAlertaVoz("Circuito normalizado. Resistor 2 operando corretamente.");
    }
});

function emitirAlertaVoz(mensagem) {
    if (ultimoEstadoAnunciado !== mensagem) {
        anuncioAcessivel.innerText = mensagem;
        ultimoEstadoAnunciado = message = mensagem;
    }
}

function atualizarAcessibilidadeTextual(calc) {
    let statusTexto = r2DefeitoAberto ? "O Resistor 2 está quebrado em circuito aberto." : "O circuito opera em estado normal.";
    let descriçãoMapeada = `Circuito em ${modo}. Fonte de ${vFonte} Volts. Resistência equivalente de ${valReq.innerText}. Corrente total de ${valITotal.innerText}. Resistor 1: ${calc.v[0].toFixed(1)}V. Resistor 2: ${calc.v[1].toFixed(1)}V. Resistor 3: ${calc.v[2].toFixed(1)}V. ${statusTexto}`;
    
    canvasFallback.innerText = descriçãoMapeada;
    canvas.setAttribute('aria-label', descriçãoMapeada);
}

function drawComponentes(calculos) {
    // Desenha Círculo da Fonte DC
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(60, 120, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Arial'; ctx.fillText("+", 56, 114); ctx.fillText("-", 57, 134);
    ctx.font = '11px Arial'; ctx.fillText(`${vFonte}V`, 48, 158);

    if (modo === 'SERIE') {
        const caminhosX = [180, 300, 420]; // CORRIGIDO: Posições dos resistores em série
        caminhosX.forEach((x, i) => {
            let estaComDefeito = (i === 1 && r2DefeitoAberto);
            ctx.strokeStyle = estaComDefeito ? '#ef4444' : '#38bdf8'; ctx.lineWidth = 2;
            ctx.fillStyle = '#1e293b'; 
            ctx.fillRect(x-20, 32, 40, 16); ctx.strokeRect(x-20, 32, 40, 16);
            
            ctx.fillStyle = '#fff'; ctx.font = '10px Arial';
            ctx.fillText(`R${i+1}`, x-7, 24);
            ctx.fillText(estaComDefeito ? "ABERTO" : `${calculos.r[i]}Ω`, x-14, 62);
            ctx.fillStyle = '#f59e0b'; ctx.fillText(`${calculos.v[i].toFixed(2)}V`, x-15, 76);
        });
    } else {
        const caminhosX = [200, 360, 480]; // CORRIGIDO: Posições dos ramos em paralelo
        caminhosX.forEach((x, i) => {
            let estaComDefeito = (i === 1 && r2DefeitoAberto);
            ctx.strokeStyle = estaComDefeito ? '#ef4444' : '#38bdf8'; ctx.lineWidth = 2;
            ctx.fillStyle = '#1e293b'; 
            ctx.fillRect(x-8, 90, 16, 40); ctx.strokeRect(x-8, 90, 16, 40);
            
            ctx.fillStyle = '#fff'; ctx.font = '10px Arial';
            ctx.fillText(`R${i+1}: ` + (estaComDefeito ? "ABERTO" : `${calculos.r[i]}Ω`), x-25, 80);
            ctx.fillStyle = '#34d399'; ctx.fillText(`${(calculos.iRamos[i]*1000).toFixed(1)}mA`, x-22, 148);
        });
    }
}

function processarMalha() {
    let req = 0, iTotal = 0;
    let vComponentes = [], iRamos = [];
    let r2Efetivo = r2DefeitoAberto ? 999999999 : r2; 

    if (modo === 'SERIE') {
        req = r1 + r2Efetivo + r3;
        iTotal = vFonte / req;
        if(r2DefeitoAberto) {
            vComponentes = [0, vFonte, 0]; 
        } else {
            vComponentes = [iTotal * r1, iTotal * r2, iTotal * r3];
        }
        iRamos = [iTotal, iTotal, iTotal];
    } else {
        let invR2 = r2DefeitoAberto ? 0 : (1/r2);
        req = 1 / ((1/r1) + invR2 + (1/r3));
        iTotal = vFonte / req;
        vComponentes = [vFonte, vFonte, vFonte];
        iRamos = [vFonte / r1, r2DefeitoAberto ? 0 : (vFonte / r2), vFonte / r3];
    }

    valReq.innerText = r2DefeitoAberto && modo === 'SERIE' ? 'INFINITA (Aberto)' : `${req.toFixed(1)} Ω`;
    valITotal.innerText = `${(iTotal * 1000).toFixed(1)} mA`;

    return { req, iTotal, v: vComponentes, iRamos, r: [r1, r2, r3] };
}

function atualizarQuadroMatematico(calc) {
    if (modo === 'SERIE') {
        let soma = calc.v[0] + calc.v[1] + calc.v[2];
        quadroMatematico.innerHTML = `
            <strong>LEI DE KIRCHHOFF DAS TENSÕES (LKT):</strong><br>
            Equação da Malha: V_Fonte = V1 + V2 + V3<br>
            Substituindo: ${vFonte}V = ${calc.v[0].toFixed(2)}V + ${calc.v[1].toFixed(2)}V + ${calc.v[2].toFixed(2)}V<br>
            Soma Real: <strong>${soma.toFixed(1)} V</strong> 
            <span style="color:#38bdf8;">[MALHA COMPROVADA]</span>
        `;
    } else {
        const iTmA = (calc.iTotal * 1000).toFixed(1);
        const i1 = (calc.iRamos[0] * 1000).toFixed(1);
        const i2 = (calc.iRamos[1] * 1000).toFixed(1);
        const i3 = (calc.iRamos[2] * 1000).toFixed(1);
        let soma = parseFloat(i1) + parseFloat(i2) + parseFloat(i3);
        quadroMatematico.innerHTML = `
            <strong>LEI DE KIRCHHOFF DAS CORRENTES (LKC):</strong><br>
            Equação do Nó: I_Total = I1 + I2 + I3<br>
            Substituindo: ${iTmA}mA = ${i1}mA + ${i2}mA + ${i3}mA<br>
            Soma Real: <strong>${soma.toFixed(1)} mA</strong> 
            <span style="color:#38bdf8;">[NÓ COMPROVADO]</span>
        `;
    }
}

function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const calc = processarMalha();
    atualizarQuadroMatematico(calc);

    // Desenho dos Fios Principais
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.strokeRect(60, 40, 480, 160);

    if (modo === 'PARALELO') {
        ctx.beginPath();
        ctx.moveTo(200, 40); ctx.lineTo(200, 200);
        ctx.moveTo(360, 40); ctx.lineTo(360, 200);
        ctx.stroke();
    }

    ctx.fillStyle = '#38bdf8';
    let velocidadeGeral = calc.iTotal * 80;

    particles.forEach((p, idx) => {
        particles[idx] += velocidadeGeral;
        let x = 60, y = 40;

        if (modo === 'SERIE') {
            let comprimento = 1280;
            if (particles[idx] > comprimento) particles[idx] -= comprimento;
            let pos = particles[idx];
            if (pos < 480) { x = 60 + pos; y = 40; }
            else if (pos < 640) { x = 540; y = 40 + (pos - 480); }
            else if (pos < 1120) { x = 540 - (pos - 640); y = 200; }
            else { x = 60; y = 200 - (pos - 1120); }
            
            if(!r2DefeitoAberto) { ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill(); }
        } else {
            let comprimento = 1280;
            if (particles[idx] > comprimento) particles[idx] -= comprimento;
            let pos = particles[idx];

            if (pos < 140) {
                x = 60 + pos; y = 40;
            } else if (pos >= 140 && pos < 600) { 
                let ramo = idx % 3;
                const ramificacoesX = [200, 360, 480]; // CORRIGIDO: Posições dos fios verticais
                x = ramificacoesX[ramo];
                
                let vRamo = (ramo === 1 && r2DefeitoAberto) ? 0 : (calc.iRamos[ramo] / calc.iTotal);
                y = 40 + ((pos - 140) * vRamo);
                if (y > 200) y = 200;
            } else {

                x = 540 - (pos - 600); if(x < 60) x = 60; y = 200;
            }
          if(y >= 40 && y <= 200 && x >= 60 && x <= 540) {     
          if(!(x === 360 && r2DefeitoAberto && y > 42 && y < 198)){
          ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fill();
          }
          }
          }
          });
          drawComponentes(calc);
          atualizarAcessibilidadeTextual(calc);
          requestAnimationFrame(loop);
          }
          loop();
