# Reopen a saved performance on a fresh machine

The portable unit is a saved level, its scene sidecar, the imported packages and the actual Level Sequence assets. Keep a second copy of the snapshot store and the original source files. A rendered movie alone cannot restore the performance controls.

## Before retiring the authoring machine

1. Save the sequences and the matching level. Stop the editor and wait for its lock to release. Check the original Arc names against the saved level. A new stage can change what older sequences show.
2. Run `uv run tools/unreal_snapshot.py --store "$STORE" save --project "$PROJECT" --expect-sequence "$ARC"`. Record the returned snapshot ID separately. Restore to a new directory and save that copy to verify the same ID. Neither file operation launches Unreal.
3. For the studio mesh distance field setting the snapshot uses format 2, which records an enabled flag. Restore writes a fresh renderer section before startup. The machine's INI files stay private. Ordinary snapshots retain format 1. This covers one startup option. Projects that depend on other settings or custom plugins need their own checks.
4. Use the [managed worker commands](../../../examples/unreal-studio/README.md#operate-a-saved-take-from-the-laptop) with the verified take ID. A local store needs explicit upload permission. The archive is limited to 512 files, 128 MiB of unique objects and a 24 MiB compressed worker bundle. Use an existing private volume replica for larger takes. Only run trusted assets. Hashes verify identity, not authorship.
5. Check the level and camera in `inspect`. Use `readback` on each saved Arc. It opens Sequencer, waits for a later tick to read channels and closes it. Check the returned sequence path, rig count, mesh distance field variable and every expected frame and value. Missing curves must fail your comparison. A rig count alone is insufficient.
6. Render the same HD interval with `render "$ARC" --bounds FIRST STOP`. The stop frame is exclusive. Compare the unedited control and the layered take together on each machine. A renderer change can alter both. Verify the source and output hashes and the frame timestamps. Stop the worker, check the Pod list and reconcile even after a failed comparison.

## Scope

The upload uses a temporary worker directory. It does not publish the take to the volume. A licensed engine cache on that volume is still required. Preserve the toolkit revision and the private store outside the engine installation. Keep the source FBX, editorial decisions, sound and final media separately. Managed publication from a new distance field worker is still gated. The existing publication workflow has separate limits on object size and inventory.
