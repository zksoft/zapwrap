import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { parseEther, formatEther } from "viem";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#10b981";
const ABI = [
  { name:"deposit", type:"function", stateMutability:"payable", inputs:[], outputs:[] },
  { name:"withdraw", type:"function", stateMutability:"nonpayable", inputs:[{name:"wad",type:"uint256"}], outputs:[] },
  { name:"balanceOf", type:"function", stateMutability:"view", inputs:[{name:"addr",type:"address"}], outputs:[{type:"uint256"}] },
  { name:"totalSupply", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
  { name:"name", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"string"}] },
] as const;
const s: Record<string,React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#080b14",color:"#e2e8f0",fontFamily:"Inter,sans-serif",padding:"24px"},
  header:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32},
  title:{fontSize:24,fontWeight:700,color:ACCENT},
  card:{background:"#111827",borderRadius:12,padding:24,marginBottom:16,border:"1px solid #1e2533"},
  label:{display:"block",fontSize:13,color:"#94a3b8",marginBottom:6},
  input:{width:"100%",background:"#1e2533",border:"1px solid #374151",borderRadius:8,padding:"10px 14px",color:"#e2e8f0",fontSize:14,boxSizing:"border-box" as const,marginBottom:14},
  btn:{background:ACCENT,color:"#000",border:"none",borderRadius:8,padding:"10px 20px",fontWeight:700,cursor:"pointer",fontSize:14,marginRight:8},
  stat:{background:"#0f172a",borderRadius:8,padding:16,textAlign:"center" as const},
};
export default function App(){
  const {isConnected,address}=useAccount();
  const [depAmt,setDepAmt]=useState("0.01");
  const [witAmt,setWitAmt]=useState("0.01");
  const {writeContract,data:hash,isPending}=useWriteContract();
  const {isLoading:confirming}=useWaitForTransactionReceipt({hash});
  const {data:bal}=useReadContract({address:ADDR,abi:ABI,functionName:"balanceOf",args:[address!],query:{enabled:!!address}});
  const {data:supply}=useReadContract({address:ADDR,abi:ABI,functionName:"totalSupply"});
  const busy=isPending||confirming;
  return(
    <div style={s.page}>
      <div style={s.header}><div><div style={s.title}>🎁 ZapWrap</div><div style={{fontSize:13,color:"#64748b"}}>ETH wrapper token</div></div><ConnectButton/></div>
      {!isConnected?<div style={{textAlign:"center",padding:60,color:"#64748b"}}>Connect wallet to wrap ETH</div>:(
        <>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
            <div style={s.stat}><div style={{fontSize:12,color:"#64748b"}}>My wETH Balance</div><div style={{fontSize:22,fontWeight:700,color:ACCENT}}>{formatEther(bal??0n)} wETH</div></div>
            <div style={s.stat}><div style={{fontSize:12,color:"#64748b"}}>Total Supply</div><div style={{fontSize:22,fontWeight:700}}>{formatEther(supply??0n)} wETH</div></div>
          </div>
          <div style={s.card}>
            <div style={{fontWeight:700,marginBottom:16}}>Deposit ETH → wETH</div>
            <label style={s.label}>Amount (ETH)</label><input type="number" style={s.input} value={depAmt} onChange={e=>setDepAmt(e.target.value)} step="0.001"/>
            <button style={{...s.btn,opacity:busy?0.6:1}} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"deposit",value:parseEther(depAmt||"0")})} disabled={busy}>{busy?"Processing...":"Wrap ETH 🎁"}</button>
          </div>
          <div style={s.card}>
            <div style={{fontWeight:700,marginBottom:16}}>Withdraw wETH → ETH</div>
            <label style={s.label}>Amount (wETH)</label><input type="number" style={s.input} value={witAmt} onChange={e=>setWitAmt(e.target.value)} step="0.001"/>
            <button style={{...s.btn,opacity:busy?0.6:1}} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"withdraw",args:[parseEther(witAmt||"0")]})} disabled={busy}>{busy?"Processing...":"Unwrap wETH 🎁"}</button>
          </div>
        </>
      )}
    </div>
  );
}