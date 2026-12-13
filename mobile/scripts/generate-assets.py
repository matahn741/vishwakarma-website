from pathlib import Path
import math
import struct
import wave
import zlib

ROOT = Path(__file__).resolve().parents[1] / "assets"
ROOT.mkdir(parents=True, exist_ok=True)
(ROOT / "sounds").mkdir(exist_ok=True)

RED = (184, 19, 43, 255)
GOLD = (255, 226, 154, 255)
WHITE = (255, 255, 255, 255)
FONT = {
    "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
    "D": ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
}

def png(path: Path, size: int, background, transparent=False):
    pixels = bytearray(size * size * 4)
    if not transparent:
        for i in range(0, len(pixels), 4):
            pixels[i:i+4] = bytes(background)

    def rect(x, y, w, h, color):
        for yy in range(max(0, y), min(size, y+h)):
            start = (yy * size + max(0, x)) * 4
            end = (yy * size + min(size, x+w)) * 4
            for offset in range(start, end, 4):
                pixels[offset:offset+4] = bytes(color)

    scale = size // 48
    glyph_width, gap = 5 * scale, 3 * scale
    left = (size - (glyph_width * 2 + gap)) // 2
    top = (size - 7 * scale) // 2
    color = WHITE if transparent else GOLD
    for index, letter in enumerate("VD"):
        for row, line in enumerate(FONT[letter]):
            for col, bit in enumerate(line):
                if bit == "1":
                    rect(left + index * (glyph_width+gap) + col*scale, top + row*scale, scale, scale, color)

    def chunk(kind, data):
        body = kind + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xffffffff)

    raw = b"".join(b"\0" + pixels[y*size*4:(y+1)*size*4] for y in range(size))
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))

png(ROOT / "vd-icon.png", 1024, RED)
png(ROOT / "vd-splash.png", 600, RED)
png(ROOT / "vd-notification.png", 96, (0, 0, 0, 0), transparent=True)

rate, seconds = 44100, 1.25
with wave.open(str(ROOT / "sounds" / "new-order.wav"), "wb") as audio:
    audio.setnchannels(1)
    audio.setsampwidth(2)
    audio.setframerate(rate)
    samples = bytearray()
    for n in range(int(rate * seconds)):
        t = n / rate
        pulse = (t % 0.42) < 0.24
        freq = 1080 if (t % 0.42) < 0.12 else 1320
        envelope = min(1, (t % 0.42) / 0.01, (0.24 - (t % 0.42)) / 0.02) if pulse else 0
        sample = int(21000 * max(0, envelope) * math.sin(2 * math.pi * freq * t))
        samples.extend(struct.pack("<h", sample))
    audio.writeframes(samples)
