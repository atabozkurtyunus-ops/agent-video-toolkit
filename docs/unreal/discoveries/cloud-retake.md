# Bring a cloud performance edit home

Use a trusted private [saved performance](portable-replay.md) with one imported action, a compatible Head bone and matching Camera. Keep the original snapshot ID. Make a separate writable copy of the complete store for the experiment. The same parent must already be present on the laptop, including every large unchanged mesh. The return command reuses those objects.

Start a [managed restore](../../../examples/unreal-studio/README.md#operate-a-saved-take-from-the-laptop) with the parent ID, a verified engine volume and an approved budget. Check the original sequence with `readback` and render the control first. The example uses shot frames at 30 fps. Set the clip offset and orbit to match your shot. For camera continuity include any existing sequence focus keys and push in the new request. An earlier Arc can contain keys that are absent from the saved level.

```sh
uv run tools/unreal_cloud.py retake '{"head_y":[[0,0],[22,0],[38,12],[52,10],[79,0],[149,0]]}' \
  --clip-start 0 --degrees 4 --allow-upload
# Use the new Arc name returned above, without the package prefix or suffix.
uv run tools/unreal_cloud.py readback "${ARC:?new sequence}"
uv run tools/unreal_cloud.py render "$ARC" --bounds 6 106
```

This creates a new sequence using the saved actor and action. The only allowed overrides are head rotation, manual focus and push. It does not duplicate arbitrary tracks from another sequence. Check key times, values and output before returning. Only one new sequence can be recovered per restored session. If a command loses its response, inspect the assets before doing anything else. Never submit the edit twice.

```sh
uv run tools/unreal_cloud.py return-sequence "$ARC" --parent "$TAKE" --store "$STORE"
```

The command stops the editor. The worker snapshots the stopped project on temporary disk. The client checks that the original file hashes and manifest settings are unchanged and only the named sequence was added. It retrieves the index and the new package, verifies all objects and installs the index last. Individual downloads are limited to 16 MiB. The existing managed publication guard stays in place. The return path writes nothing to the shared volume.

Save the returned snapshot ID separately. Restore it to a new private directory and compare the ID after saving again. Stop the worker promptly. Check the Pod list and reconcile charges. Preserve an independent backup before relying on the result. For a recovery trial use a fresh worker with the new ID and local store. Read the keys and render both sequences with the same bounds. Compare the acting change on each worker and the replay difference between workers. A second authoring command would invalidate the test.
