"""Build a JianYing (剪映专业版) draft from a layered export manifest.

usage: python jianying_draft.py manifest.json
Manifest (all times in seconds):
{
  "name": "...", "width": 1920, "height": 1080, "fps": 30,
  "out_root": "<folder that will contain the draft folder>",
  "main":  [ {"path", "start", "dur", "src_start", "volume"} ],      # bottom video track
  "fx":    [ [ {"path", "start", "dur"} ], ... ],                     # overlay tracks, bottom → top
  "audio": [ {"path", "start", "dur", "src_start", "volume"} ],
  "srt": "<path or null>",
  "install_root": "<jianying draft root or null>"
}
Prints JSON: {"draft": "<path>", "installed": "<path or null>"}
Uses pyJianYingDraft (https://github.com/GuanYixuan/pyJianYingDraft).
"""
import json
import os
import shutil
import subprocess
import sys

if os.name == "nt":
    _CREATE_NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)
    _orig_popen = subprocess.Popen

    class _HiddenPopen(_orig_popen):
        def __init__(self, *args, **kwargs):
            kwargs["creationflags"] = kwargs.get("creationflags", 0) | _CREATE_NO_WINDOW
            super().__init__(*args, **kwargs)

    subprocess.Popen = _HiddenPopen

import pyJianYingDraft as draft
from pyJianYingDraft import ClipSettings, TextStyle, Timerange, TrackSpec, TrackType

US = 1_000_000


def us(sec: float) -> int:
    return int(round(sec * US))


def _add_video_track(script, track_name: str, clips: list, *, default_volume: float = 0.0, use_src: bool = False) -> None:
    if not clips:
        return
    ref = script.append_track(TrackSpec(TrackType.video, track_name))
    prev_end = 0
    for c in sorted(clips, key=lambda x: x["start"]):
        mat = draft.VideoMaterial(c["path"])
        still = bool(c.get("still"))
        start = max(us(c["start"]), prev_end)
        req_dur = max(1, us(c["dur"]))
        if still:
            dur = min(req_dur, mat.duration) if mat.duration > 0 else req_dur
            src_range = None
        else:
            src_start = max(0, us(c.get("src_start", 0))) if use_src else 0
            if mat.duration > 0:
                if src_start >= mat.duration:
                    continue
                dur = min(req_dur, mat.duration - src_start)
            else:
                dur = req_dur
            if dur <= 0:
                continue
            src_range = Timerange(src_start, dur)
        seg = draft.VideoSegment(
            mat,
            Timerange(start, dur),
            source_timerange=src_range,
            volume=float(c.get("volume", default_volume)),
        )
        script.add_segment(seg, ref)
        prev_end = start + dur


def _add_audio_track(script, track_name: str, clips: list) -> None:
    if not clips:
        return
    ref = script.append_track(TrackSpec(TrackType.audio, track_name))
    prev_end = 0
    for c in sorted(clips, key=lambda x: x["start"]):
        mat = draft.AudioMaterial(c["path"])
        start = max(us(c["start"]), prev_end)
        req_dur = max(1, us(c["dur"]))
        src_start = max(0, us(c.get("src_start", 0)))
        if mat.duration > 0:
            if src_start >= mat.duration:
                continue
            dur = min(req_dur, mat.duration - src_start)
        else:
            dur = req_dur
        if dur <= 0:
            continue
        seg = draft.AudioSegment(
            mat,
            Timerange(start, dur),
            source_timerange=Timerange(src_start, dur),
            volume=float(c.get("volume", 1.0)),
        )
        script.add_segment(seg, ref)
        prev_end = start + dur


def main(manifest_path: str) -> None:
    m = json.load(open(manifest_path, encoding="utf-8"))
    os.makedirs(m["out_root"], exist_ok=True)
    folder = draft.DraftFolder(m["out_root"])
    script = folder.create_draft(m["name"], m["width"], m["height"], fps=int(m["fps"]), allow_replace=True)

    # background layers sit under the main video (visible around picture-in-picture)
    _add_video_track(script, "背景", m.get("bg") or [], default_volume=0.0, use_src=False)

    # main video track
    _add_video_track(script, "主视频", m.get("main") or [], default_volume=1.0, use_src=True)

    # overlay effect tracks (each transparent layer is its own clip)
    for i, track in enumerate(m.get("fx") or []):
        _add_video_track(script, f"动效{i + 1}", track, default_volume=0.0, use_src=False)

    _add_audio_track(script, "音频", m.get("audio") or [])

    # music and sound effect tracks
    for t in m.get("audio_extra", []):
        _add_audio_track(script, t.get("name", "音效"), t.get("clips") or [])

    if m.get("srt"):
        script.import_srt(
            m["srt"],
            "字幕",
            text_style=TextStyle(size=6, align=1, auto_wrapping=True, color=(1.0, 1.0, 1.0)),
            clip_settings=ClipSettings(transform_y=-0.8),
        )

    script.save()
    draft_dir = os.path.join(m["out_root"], m["name"])

    installed = None
    root = m.get("install_root")
    if root and os.path.isdir(root):
        target = os.path.join(root, m["name"])
        if os.path.realpath(os.path.dirname(target)) != os.path.realpath(root):
            raise ValueError("非法草稿名")
        if os.path.exists(target):
            shutil.rmtree(target)
        shutil.copytree(draft_dir, target)
        installed = target

    print(json.dumps({"draft": draft_dir, "installed": installed}, ensure_ascii=False))


if __name__ == "__main__":
    try:
        main(sys.argv[1])
    except Exception as e:  # surface a readable error to the server
        print(f"剪映草稿生成失败: {type(e).__name__}: {e}", file=sys.stderr)
        sys.exit(1)
