# Upstream provenance

Copied from the compact design package of [`Leonxlnx/taste-skill` v2.6.0](https://github.com/Leonxlnx/taste-skill/releases/tag/v2.6.0), release asset `design-taste-frontend-2.6.0.zip`, at commit:

```text
7de35f0ae302b709f3d3e402d637288bd0298632
```

Release asset SHA-256 (matches the release `SHA256SUMS.txt`):

```text
9b7262eb51a2d6c08e924ccf037743f3dc72870dd9405ddf4d73c56a29e67c02
```

`node tools/pack.mjs` at that commit rebuilds a byte-identical ZIP. The package is upstream's portable subset of `skills/taste-skill`: an allowlist keeps the 2.5 kit, field studies and the Stop hook out. The full skill folder is about 120 MB; the compact package is 164 files.

The adjacent `LICENSE` is the upstream MIT license from the package (byte-identical to the repository root `LICENSE`).

## Local edits

None. The package files are verbatim; this `UPSTREAM.md` is the only added file.

## Update

1. Download `design-taste-frontend-<version>.zip` and `SHA256SUMS.txt` from the upstream release, and check the checksum.
2. Replace every file in this folder with the ZIP contents, then restore this `UPSTREAM.md` with the new tag, commit and checksum.
3. Check the files other skills cite: `references/writing.md` (design-phase copy lens) and the `SKILL.md` sections in `ask-hi` `references/discovery-and-docs.md`.
