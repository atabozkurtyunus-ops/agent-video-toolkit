# Recover successive sequences before shutdown

The [cloud retake trial](cloud-retake.md) returned one edit after stopping Unreal. This offline rehearsal tests the return path for two edits while keeping the same session. A live editor and the provider transport still need qualification.

## Rehearse locally

Run from the checkout with the toolkit dependencies installed.

```sh
uv run python -m unittest discover -s tests/python -p test_unreal_checkpoints.py -v
```

The test substitutes the authoring reply, editor inventory and network transport. It exercises the controller locks, stage scan, worker snapshot, chunk assembly, client validation and fresh restores. It interrupts the second package after 480,000 bytes and also interrupts installation between the package and index. In both cases the previous snapshot restores. A retry uses the recorded worker digest. The test restores and resaves every version to compare digests.

A separate private rehearsal replayed two previously saved packages from a reduced 72-file fixture. Each return transferred a new package and its index. The resulting 73-file and 74-file snapshots matched the two recorded IDs after fresh restores and saves. The rehearsal measures file recovery only. It cannot show whether a running editor has flushed every change or whether the keys play correctly.

## Procedure for a future approved worker trial

Use one writer and a separate writable copy of the complete parent store. Follow the [managed restore and first edit](cloud-retake.md). Before stopping, use the saved Arc name and the original snapshot ID. Return each edit promptly, before idle expiry or creative review.

```sh
uv run tools/unreal_cloud.py checkpoint-sequence "$ARC" --parent "$TAKE" --store "$STORE"
```

Record the returned snapshot ID as FIRST. Restore it to a new directory and check its contents. Check the original and revised keys with readback. The next edit starts from the saved level, so specify every desired camera and performance override again. Use the actual clip offset and orbit.

```sh
uv run tools/unreal_cloud.py retake '{"push_percent":5}' --parent "${FIRST:?first checkpoint}" \
  --clip-start 0 --degrees 4 --allow-upload
# Use the new sequence name from the reply.
uv run tools/unreal_cloud.py checkpoint-sequence "${SECOND_ARC:?new Arc}" --parent "$FIRST" --store "$STORE"
```

The worker inspects the asset, holds the command locks and snapshots saved files to temporary disk. It scans the entire stage. Only the return transfer is incremental. The laptop requires an unchanged parent and exactly one named package addition, verifies the objects and installs the index last. Keep both IDs and back up the store separately. For the last pending edit, the stopped return command also accepts the latest installed parent. Stop the worker promptly and reconcile billing.

## Failures and limits

* After a lost authoring reply inspect the assets and keys. Never repeat an uncertain edit. A second attempt stays blocked until the checkpoint installs.
* After a lost checkpoint reply repeat the same checkpoint command while the worker remains available. It can rescan saved files if no digest arrived. The recorded digest pins a transfer retry. An earlier implementation also pinned a verified index with an invalid delta forever. The client now records that rejected ID, keeps authoring blocked and permits a fresh scan after the stage is corrected. Interrupted downloads restart from the beginning. An incomplete local package or index cannot advance the receipt.
* An early test passed the latest parent ID as the worker's original restore ID. Those identities diverge on the second edit. Keep the lease unchanged and record the parent separately.
* Downloads do not reset the idle timer. Allow time for the scan and transfer when choosing the idle timeout within an approved lease. A live checkpoint has no post-exit grace period.
* A busy mailbox, pending level save, changed parent or extra package blocks recovery. Preserve evidence and investigate. The locks coordinate toolkit commands only. Do not edit the project concurrently. A lease ending before recovery can lose an unreturned revision.
