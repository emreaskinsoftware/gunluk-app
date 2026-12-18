import "fake-indexeddb/auto";
import { expect, test } from "vitest";
import * as idb from "../lib/idb";
import { encryptJson } from "../lib/crypto";
import { createVault, changePassphrase, exportBackup, getEntry, importBackup, unlockVault } from "./vault";

test("yarım yazma, parola değişimi ve yedekten dönüşte kayıtlar korunur", async () => {
  const password = "deneme parolası 1";
  const key = await createVault(password);
  const data = { content: "<p>Deneme</p>", files: [], plainText: "Deneme" };
  const row = { id: "one", createdAt: 1, updatedAt: 1, rating: 4, kind: "diary", cipher: await encryptJson(key, data) };
  await idb.commitVault({ entries: [row] });
  const backup = await exportBackup(key);
  await expect(idb.commitVault({ replace: true, entries: [row], attachments: [{}] })).rejects.toThrow();
  await expect(importBackup({ ...backup, entryCount: 10 }, password, "replace")).rejects.toThrow();
  expect((await getEntry(key, "one")).content).toEqual(data.content);
  await idb.commitVault({ removeEntries: ["one"] });
  expect(await getEntry(key, "one")).toBeNull();
  await importBackup(backup, password, "replace");
  await changePassphrase(key, "deneme parolası 2");
  const updated = await unlockVault("deneme parolası 2");
  expect((await getEntry(updated, "one")).content).toEqual(data.content);
  await expect(unlockVault(password)).rejects.toThrow();
});
