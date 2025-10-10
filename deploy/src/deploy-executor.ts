import 'dotenv/config';
import { ethers } from 'ethers';
import fs from 'node:fs';
import path from 'node:path';

// NOTE: You should compile contracts beforehand (pnpm --filter @arbitrage/contracts build)
// Then reference the JSON artifact produced by Hardhat.

const ARTIFACT = path.resolve(process.cwd(), '../contracts/artifacts/contracts/src/Executor.sol/Executor.json');

async function main() {
  const rpc = process.env.DEPLOY_RPC!;
  const pk  = process.env.DEPLOY_PK!;
  const provider = new ethers.JsonRpcProvider(rpc);
  const wallet   = new ethers.Wallet(pk, provider);

  const artifact = JSON.parse(fs.readFileSync(ARTIFACT, 'utf-8'));
  const factory  = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  const c = await factory.deploy();
  const addr = await c.getAddress();
  console.log('Executor deployed at', addr);
}

main().catch((e) => { console.error(e); process.exit(1); });
