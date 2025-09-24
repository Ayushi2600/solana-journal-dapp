import { AnchorProvider, Program } from "@coral-xyz/anchor";
import { Cluster, PublicKey } from "@solana/web3.js";
import JournalIDL from "../target/idl/journal.json";
import type { Journal } from "../target/types/journal";

export { Journal, JournalIDL };

export const JOURNAL_PROGRAM_ID = new PublicKey(
  JournalIDL.address
);

export function getJournalProgram(provider: AnchorProvider, address?: PublicKey) {
  return new Program(
    { ...JournalIDL, address: address ? address.toBase58() : JournalIDL.address} as Journal, 
    provider
  );
}

export function getJournalProgramId(cluster: Cluster) {
  switch (cluster) {
    case "devnet":
    case "testnet":
      return new PublicKey('7oeUadK8iyW5mktUx3WNrLCdAujf7m3wfxSBd5DzXGY3')
    case "mainnet-beta":
    default:
      return JOURNAL_PROGRAM_ID;
  }
}

export async function getJournalPda(title: string, owner: PublicKey) {
  return PublicKey.findProgramAddressSync(
    [ Buffer.from(title), owner.toBuffer()],
    JOURNAL_PROGRAM_ID
  )
}



