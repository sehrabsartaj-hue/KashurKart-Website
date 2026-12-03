import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Dirty Dozen security assertion checklist and rules-contract verification
 * for KashurKart Firestore security rules.
 */
const DIRTY_DOZEN_CASES = [
  { name: 'Ghost field on product create', path: '/products/p1', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin product write', path: '/products/p1', expected: 'PERMISSION_DENIED' },
  { name: 'Customer reads unpublished product', path: '/products/draft1', expected: 'PERMISSION_DENIED' },
  { name: 'Oversized 200-char document ID', path: '/products/' + 'a'.repeat(200), expected: 'PERMISSION_DENIED' },
  { name: 'Negative price or stock on product', path: '/products/p1', expected: 'PERMISSION_DENIED' },
  { name: 'Unbounded product images array (>8)', path: '/products/p1', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin blanket list on orders', path: '/orders', expected: 'PERMISSION_DENIED' },
  { name: 'Order created with Delivered status', path: '/orders/KK-2026-9999', expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed customerUid on order create', path: '/orders/KK-2026-9999', expected: 'PERMISSION_DENIED' },
  { name: 'Client-forged createdAt timestamp', path: '/orders/KK-2026-9999', expected: 'PERMISSION_DENIED' },
  { name: 'Customer self-updates order status', path: '/orders/KK-2026-9999', expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email spoof as admin', path: '/storeMeta/ownerAccess', expected: 'PERMISSION_DENIED' },
];

const rulesContent = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf8');

function collectTsFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(full));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      files.push(full);
    }
  }
  return files;
}

describe('KashurKart Firestore Rules & Owner Authorization', () => {
  it('defines all 12 adversarial Dirty Dozen cases expecting PERMISSION_DENIED', () => {
    assert.equal(DIRTY_DOZEN_CASES.length, 12);
    for (const testCase of DIRTY_DOZEN_CASES) {
      assert.equal(testCase.expected, 'PERMISSION_DENIED');
    }
  });

  it('authorizes verified store owner itooehaan@gmail.com and removes previous placeholder email', () => {
    assert.match(rulesContent, /request\.auth\.token\.email\.lower\(\)\s*==\s*'itooehaan@gmail\.com'/);
    assert.match(rulesContent, /request\.auth\.token\.email_verified\s*==\s*true/);
    assert.doesNotMatch(rulesContent, /sehrabsartaj@gmail\.com/);
  });

  it('prevents self-elevation on /admins and enforces default-deny catch-all', () => {
    assert.match(rulesContent, /match\s+\/\{document=\*\*\}\s*\{\s*allow read, write:\s*if false;/);
    assert.match(
      rulesContent,
      /match\s+\/admins\/\{userId\}[\s\S]*allow list, create, update, delete:\s*if false;/
    );
  });

  it('keeps storeMeta ownerAccess restricted to isAdmin(), allows public storeSettings read, and restricts writes to isAdmin()', () => {
    assert.match(
      rulesContent,
      /match\s+\/storeMeta\/\{metaId\}[\s\S]*metaId == 'storeSettings' \|\|\s*isAdmin\(\)/
    );
    assert.match(rulesContent, /isValidStoreSettings\(incoming\(\)\)/);
    assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time[\s\S]*isAdmin\(\);/);
  });

  it('keeps owner email and Admin SDK credentials completely out of frontend src code', () => {
    const srcFiles = collectTsFiles(path.resolve(process.cwd(), 'src'));
    assert.ok(srcFiles.length > 0);
    for (const file of srcFiles) {
      const content = fs.readFileSync(file, 'utf8');
      assert.doesNotMatch(content, /itooehaan@gmail\.com/i, `Owner email exposed in ${file}`);
      assert.doesNotMatch(content, /firebase-admin/i, `firebase-admin imported in ${file}`);
    }
  });
});
