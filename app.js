// app.js - dApp DeFi educativa (simulación completa)

// --- CONFIG: placeholder mientras no hay contrato real
const TOKEN_ADDRESS = "0xREPLACE_TOKEN_ADDRESS";
const STAKING_ADDRESS = "0xREPLACE_STAKING_ADDRESS";

// --- ABIs mínimos (ejemplo)
const tokenAbi = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)"
];

const stakingAbi = [
  "function stake(uint256 amount)",
  "function withdraw()",
  "function getRewards(address user) view returns (uint256)",
  "function requestLoan(uint256 amount)",
  "function repayLoan(uint256 amount)",
  "function getUserInfo(address user) view returns (uint256,uint256,uint256,uint256,uint256)",
  "function calculateMaxLoan(address user) view returns (uint256)"
];

// --- Variables de estado
let provider, signer, userAddress, tokenContract, stakingContract, tokenDecimals = 18;
let LTV = 0.5; // Loan-to-Value simulado (50%)

// --- Elementos UI
const connectBtn = document.getElementById('connectBtn');
const addrSpan = document.getElementById('addr');
const networkSpan = document.getElementById('network');
const statusEl = document.getElementById('status');
const logEl = document.getElementById('log');

const stkBalanceEl = document.getElementById('stkBalance');
const stakedAmountEl = document.getElementById('stakedAmount');
const rewardsEl = document.getElementById('rewards');
const loanDebtEl = document.getElementById('loanDebt');
const collateralEl = document.getElementById('collateral');
const maxLoanEl = document.getElementById('maxLoan');

const stakeForm = document.getElementById('stakeForm');
const stakeAmountInput = document.getElementById('stakeAmount');
const withdrawBtn = document.getElementById('withdrawBtn');

const depositCollateralForm = document.getElementById('depositCollateralForm');
const collateralAmountInput = document.getElementById('collateralAmount');

const requestLoanForm = document.getElementById('requestLoanForm');
const loanAmountInput = document.getElementById('loanAmount');

const repayLoanForm = document.getElementById('repayLoanForm');
const repayAmountInput = document.getElementById('repayAmount');

const ltvInput = document.getElementById('ltvInput'); // opcional, para editar LTV

// --- UTIL: log y status
function log(msg){
  const t = new Date().toLocaleTimeString();
  logEl.textContent = `[${t}] ${msg}\n` + logEl.textContent;
}

function setStatus(s){
  statusEl.textContent = `Estado: ${s}`;
}

// --- Simulación de dashboard
async function refreshDashboard() {
  try {
    setStatus("Actualizando dashboard...");
    const staked = ethers.utils.parseUnits("50", 18);
    const rewards = ethers.utils.parseUnits("5", 18);
    const balance = ethers.utils.parseUnits("200", 18);
    const loanDebt = ethers.utils.parseUnits("30", 18);
    const collateral = ethers.utils.parseUnits("40", 18);

    // Cálculo maxLoan usando LTV
    const ltvBN = ethers.utils.parseUnits(LTV.toString(), 18);
    const maxLoan = collateral.mul(ltvBN).div(ethers.utils.parseUnits("1", 18));

    stkBalanceEl.textContent = ethers.utils.formatUnits(balance, tokenDecimals);
    stakedAmountEl.textContent = ethers.utils.formatUnits(staked, tokenDecimals);
    rewardsEl.textContent = ethers.utils.formatUnits(rewards, tokenDecimals);
    loanDebtEl.textContent = ethers.utils.formatUnits(loanDebt, tokenDecimals);
    collateralEl.textContent = ethers.utils.formatUnits(collateral, tokenDecimals);
    maxLoanEl.textContent = ethers.utils.formatUnits(maxLoan, tokenDecimals);

    setStatus("Dashboard actualizado (simulado).");
    log("Dashboard simulado actualizado.");
  } catch(err){
    console.error(err);
    setStatus("Error actualizando dashboard: " + (err.message||err));
  }
}

// --- Funciones de interacción simuladas
async function onStake(e){
  e.preventDefault();
  const value = stakeAmountInput.value;
  if (!value || Number(value) <= 0) return alert("Ingresa una cantidad válida");
  console.log(`Simulación: stake ${value} STK`);
  alert(`Simulación: stake ${value} STK enviado al contrato`);
  await refreshDashboard();
}

async function onWithdraw(){
  console.log("Simulación: withdraw");
  alert("Simulación: retiro de stake + recompensas enviado al contrato");
  await refreshDashboard();
}

async function onDepositCollateral(e){
  e.preventDefault();
  const value = collateralAmountInput.value;
  if (!value || Number(value) <= 0) return alert("Ingresa una cantidad válida");
  console.log(`Simulación: depósito de colateral ${value} STK`);
  alert(`Simulación: colateral ${value} STK depositado`);
  await refreshDashboard();
}

async function onRequestLoan(e){
  e.preventDefault();
  const value = loanAmountInput.value;
  if (!value || Number(value) <= 0) return alert("Ingresa una cantidad válida");

  const amountBN = ethers.utils.parseUnits(value.toString(), tokenDecimals);
  const maxLoanBN = ethers.utils.parseUnits(maxLoanEl.textContent, tokenDecimals);
  if (amountBN.gt(maxLoanBN)) return alert(`Monto excede máximo permitido: ${ethers.utils.formatUnits(maxLoanBN, tokenDecimals)} STK`);

  console.log(`Simulación: requestLoan ${value} STK`);
  alert(`Simulación: préstamo ${value} STK solicitado`);
  await refreshDashboard();
}

async function onRepayLoan(e){
  e.preventDefault();
  const value = repayAmountInput.value;
  if (!value || Number(value) <= 0) return alert("Ingresa una cantidad válida");
  console.log(`Simulación: repayLoan ${value} STK`);
  alert(`Simulación: préstamo ${value} STK devuelto`);
  await refreshDashboard();
}

// --- Conectar wallet
async function connectWallet(){
  if (!window.ethereum){
    alert("Instala MetaMask");
    return;
  }
  provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = provider.getSigner();
  userAddress = await signer.getAddress();
  addrSpan.textContent = userAddress;
  const network = await provider.getNetwork();
  networkSpan.textContent = `| red: ${network.name} (chainId ${network.chainId})`;

  setStatus("Conectado (simulación de contratos)");
  tokenContract = new ethers.Contract(TOKEN_ADDRESS, tokenAbi, signer);
  stakingContract = new ethers.Contract(STAKING_ADDRESS, stakingAbi, signer);

  try { tokenDecimals = await tokenContract.decimals(); } catch(e){ tokenDecimals=18; }

  window.ethereum.on('accountsChanged', ()=> window.location.reload());
  window.ethereum.on('chainChanged', ()=> window.location.reload());

  await refreshDashboard();
}

// --- Event listeners
window.addEventListener('load', ()=>{
  if (!window.ethereum){
    setStatus("MetaMask no detectado.");
    connectBtn.disabled = true;
    return;
  }
  connectBtn.addEventListener('click', connectWallet);
  stakeForm.addEventListener('submit', onStake);
  withdrawBtn.addEventListener('click', onWithdraw);
  depositCollateralForm.addEventListener('submit', onDepositCollateral);
  requestLoanForm.addEventListener('submit', onRequestLoan);
  repayLoanForm.addEventListener('submit', onRepayLoan);
  if(ltvInput){
    ltvInput.addEventListener('input', e => {
      const val = Number(e.target.value);
      if(val>0 && val<=100) LTV = val/100;
      refreshDashboard();
    });
  }
  setStatus("Listo: conectar billetera (simulación).");
});
