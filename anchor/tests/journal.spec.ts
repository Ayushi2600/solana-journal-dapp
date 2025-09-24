import * as anchor from '@coral-xyz/anchor';
import { Program } from '@coral-xyz/anchor';
import { Keypair, PublicKey } from '@solana/web3.js';
import { Journal } from '../target/types/journal';

describe('journal', () => {
  // Configure the client to use the local cluster.
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const payer = provider.wallet as anchor.Wallet;

  const program = anchor.workspace.Journal as Program<Journal>;

  const title = "My First Journal";
  const message = "This is my first journal entry.";
  let journalEntryPDA: PublicKey;
  let bump: number;

  beforeAll(async () => {
    // Derive PDA for the journal entry
    [journalEntryPDA, bump] = PublicKey.findProgramAddressSync(
      [ Buffer.from(title), payer.publicKey.toBuffer()],
      program.programId
    );
  });

  it('Create Journal Entry', async () => {
    await program.methods
      .createJournalEntry(title, message)
      .accounts({
        journalEntry: journalEntryPDA,
        owner: payer.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const journalEntry = await program.account.journalEntryState.fetch(journalEntryPDA);
    expect(journalEntry.title).toEqual(title);
    expect(journalEntry.message).toEqual(message);
    expect(journalEntry.owner.toBase58()).toEqual(payer.publicKey.toBase58());
  });

  it('Update Journal Entry', async () => {
    const updatedMessage = "This is an updated journal entry.";

    await program.methods
      .updateJournalEntry(title, updatedMessage)
      .accounts({
        journalEntry: journalEntryPDA,
        owner: payer.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const journalEntry = await program.account.journalEntryState.fetch(journalEntryPDA);
    expect(journalEntry.message).toEqual(updatedMessage);
  });

  it('Delete Journal Entry', async () => {

    await program.methods
      .deleteJournalEntry(title)
      .accounts({
        journalEntry: journalEntryPDA,
        owner: payer.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const deletedEntry = await program.account.journalEntryState.fetchNullable(journalEntryPDA);
    expect(deletedEntry).toBeNull();
  });
});
