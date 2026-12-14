"""Transcribe a media file with faster-whisper and split into short subtitle lines.

Prints JSON lines to stdout: {"progress": 0.3, "message": "..."} and finally {"result": [...]}.
Each result line: {"start": sec, "end": sec, "text": str}
"""
import argparse
import json
import os
import re
import sys

def emit(**kw):
    print(json.dumps(kw, ensure_ascii=False), flush=True)

PUNCT_BREAK = set("。！？!?；;")
PUNCT_SOFT = set("，,、：:")
STRIP = "，。,.、；;：:！!？? "

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--model", default="small")
    ap.add_argument("--language", default="zh")
    ap.add_argument("--max-chars", type=int, default=16)
    a = ap.parse_args()

    try:
        import zhconv  # traditional -> simplified
        to_simp = lambda s: zhconv.convert(s, "zh-cn")
    except Exception:
        to_simp = lambda s: s

    from faster_whisper import WhisperModel

    emit(progress=0.02, message=f"加载模型 {a.model}（首次会下载）…")
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    device = "CPU"

    # decode with ffmpeg ourselves (avoids PyAV version issues)
    import subprocess
    import numpy as np
    # 16-bit WAV through a pipe works even with minimal ffmpeg builds (no raw PCM muxers)
    sub_kwargs = {"creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0x08000000)} if os.name == "nt" else {}
    wav = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", a.file, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le",
         "-f", "wav", "-fflags", "+bitexact", "-map_metadata", "-1", "-"],
        capture_output=True, check=True, **sub_kwargs,
    ).stdout
    pos, data = 12, b""
    while pos + 8 <= len(wav):
        cid = wav[pos:pos + 4]
        size = int.from_bytes(wav[pos + 4:pos + 8], "little")
        if cid == b"data":
            data = wav[pos + 8:]
            break
        pos += 8 + size + (size & 1)
    data = data[: len(data) // 2 * 2]
    audio = np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0

    emit(progress=0.05, message=f"识别中（{device}）…")
    segments, info = model.transcribe(
        audio,
        language=a.language or None,
        word_timestamps=True,
        vad_filter=True,
        initial_prompt="以下是普通话的句子，使用简体中文和标点符号。",
    )
    total = info.duration or 1

    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append((w.start, w.end, to_simp(w.word)))
        emit(progress=min(0.98, 0.05 + 0.93 * seg.end / total), message=f"识别中（{device}）… {seg.end:.0f}/{total:.0f} 秒")

    # group words into short lines; prefer breaking at punctuation
    def vis_len(s):
        # count CJK as 1, latin roughly half
        return sum(1 if ord(ch) > 0x2E80 else 0.5 for ch in s.strip())

    def text_of(ws):
        return "".join(w[2] for w in ws)

    def ends_with(w, chars):
        t = w[2].strip()
        return bool(t) and t[-1] in chars

    lines = []

    def emit_line(ws):
        if not ws:
            return
        t = text_of(ws)
        t = re.sub(r"(?<=[一-鿿])\s+(?=[一-鿿])", "", t)
        t = t.replace("?", "？").replace("!", "！")
        t = re.sub(r"[，,、。；;：:]+", " ", t)
        t = re.sub(r"\s+", " ", t).strip().strip(STRIP.replace("？", "").replace("！", "").replace("?", "").replace("!", ""))
        if t:
            lines.append({"start": round(ws[0][0], 3), "end": round(ws[-1][1], 3), "text": t})

    cur = []
    for w in words:
        if cur and (w[0] - cur[-1][1] > 0.6):
            emit_line(cur)
            cur = []
        if cur and vis_len(text_of(cur) + w[2]) > a.max_chars:
            # split at the last soft punctuation if there is one far enough in
            cut = None
            for i in range(len(cur) - 1, -1, -1):
                if ends_with(cur[i], PUNCT_SOFT | PUNCT_BREAK) and vis_len(text_of(cur[: i + 1])) >= 2:
                    cut = i + 1
                    break
            if cut:
                emit_line(cur[:cut])
                cur = cur[cut:]
            else:
                emit_line(cur)
                cur = []
        cur.append(w)
        if ends_with(w, PUNCT_BREAK) or (ends_with(w, PUNCT_SOFT) and vis_len(text_of(cur)) >= a.max_chars * 0.5):
            emit_line(cur)
            cur = []
    emit_line(cur)

    emit(
        progress=1,
        message="完成",
        result=lines,
        words=[{"start": round(w[0], 3), "end": round(w[1], 3), "text": w[2].strip()} for w in words if w[2].strip()],
    )

if __name__ == "__main__":
    try:
        main()
    except Exception as e:
        print(f"识别失败: {e}", file=sys.stderr)
        sys.exit(1)
