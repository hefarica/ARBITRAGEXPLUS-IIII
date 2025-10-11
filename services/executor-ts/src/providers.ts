import { ethers } from 'ethers'; export function makeProvider(){ return new ethers.JsonRpcProvider(process.env.RPC_PRIMARY!); }
