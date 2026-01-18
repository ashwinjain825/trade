# Rewriting the complete ENCODER with the updated encryption_data structure (25x4 SKJ with 3 orientation blocks and 40 data + 39 correction patterns)

from PIL import Image, ImageDraw
from datetime import datetime
import os
import encryption
encryption_data = encryption.encryption_data


# 🧊 Step: Convert input to 40-char block
def pad_message(s):
    return s[:40].ljust(40, "~")

# 🔐 Step: Encode the message using encryption
def encode_string(s):
    return ''.join(encryption_data[c] for c in s if c in encryption_data)

# 🔁 Generate 39 correction patterns (rolling checksum)
def generate_correction_patterns(bits):
    correction = []
    for i in range(39):
        a = bits[i*9:(i+1)*9]
        b = bits[(i+1)*9:(i+2)*9]
        summed = ''
        for x, y in zip(a, b):
            total = int(x) + int(y)
            summed += '1' if total >= 1 else '0'  # 2 treated as 1
        correction.append(summed)
    return correction


def add_space_on_7th_char(s):
    if len(s) < 7:
        return s
    return s[:6] + ' ' + s[6:]

# 🧱 Create and save the image
def encode_data_to_skj_25x4(data):
    data = add_space_on_7th_char(data)
    data = pad_message(data)
    encoded_bits = encode_string(data)  # 40*9 = 360 bits

    correction_blocks = generate_correction_patterns(encoded_bits)
    all_patterns = [encryption_data[c] for c in data] + correction_blocks

    # Add 3 fixed orientation markers
    TL = "111111111"
    TR = "101010101"
    BR = "000111000"
    all_patterns = [TL, TR, BR] + all_patterns

    os.makedirs("img", exist_ok=True)
    filename = f"img/skj_{datetime.now().strftime('%Y%m%d_%H%M%S')}.png"

    img_size = 90  # 10 * 9
    img = Image.new("RGB", (img_size*10, img_size*10), "white")
    draw = ImageDraw.Draw(img)

    for idx, pattern in enumerate(all_patterns):
        row, col = divmod(idx, 10)
        for r in range(9):
            for c in range(9):
                if pattern[c] == '1':
                    x = (col * 9 + c) * 10
                    y = (row * 9 + r) * 10
                    draw.rectangle([x, y, x+10, y+10], fill="black")

    img.save(filename)
    print(f"✅ SKJ image saved: {filename}")

encode_data_to_skj_25x4("Partha is a good boy")