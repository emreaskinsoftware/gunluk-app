import { expect, test } from "vitest";
import { deriveKey, newSalt, encryptJson, decryptJson } from "./crypto";

test("şifreli kaydı yalnızca doğru anahtar açar", async () => {
  const salt = newSalt();
  const key = await deriveKey("deneme", salt);
  const record = { content: "<p>İlk sayfam</p>", files: [] };
  const cipher = await encryptJson(key, record);
  expect(await decryptJson(key, cipher)).toEqual(record);
  const other = await deriveKey("başka", salt);
  await expect(decryptJson(other, cipher)).rejects.toThrow();
});
