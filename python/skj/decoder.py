import cv2
import numpy as np
from datetime import datetime
import os
import encryption

encryption_data = encryption.encryption_data
pattern_to_char = {v: k for k, v in encryption_data.items()}

def read_block_pattern(binary_img, row, col):
    pattern = ''
    for i in range(9):
        block = binary_img[row*90:row*90+10, col*90 + i*10 : col*90 + i*10 + 10]
        avg = np.mean(block)
        pattern += '1' if avg < 128 else '0'
    return pattern

def correct_pattern(p1, p2, expected_sum):
    # Bit-wise add
    result = ''
    for a, b in zip(p1, p2):
        total = int(a) + int(b)
        total %= 2  # 2 is treated as 0 (no correction applied)
        result += str(total)
    return result == expected_sum or result == expected_sum.replace('2', '0')

def decode_skj_with_correction(path):
    img = cv2.imread(path)
    if img is None:
        print("❌ Image not found!")
        return

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    resized = cv2.resize(gray, (900, 900))
    _, binary = cv2.threshold(resized, 128, 255, cv2.THRESH_BINARY)

    blocks = []
    for row in range(10):
        for col in range(10):
            if (row, col) in [(0, 0), (0, 9), (9, 9)]:
                continue
            pattern = read_block_pattern(binary, row, col)
            blocks.append(pattern)

    data_blocks = blocks[:40]
    parity_blocks = blocks[40:]

    decoded_chars = []
    for i in range(40):
        pat = data_blocks[i]
        decoded_chars.append(pattern_to_char.get(pat, "?"))

    # Try correcting if any "?" found
    for i in range(1, 39):
        p1 = data_blocks[i - 1]
        p2 = data_blocks[i]
        expected = parity_blocks[i - 1]

        if pattern_to_char.get(p1) is None or pattern_to_char.get(p2) is None:
            for cand1 in pattern_to_char:
                for cand2 in pattern_to_char:
                    sum_check = "".join(str((int(a) + int(b)) % 2) for a, b in zip(cand1, cand2))
                    if sum_check == expected:
                        data_blocks[i - 1] = cand1
                        data_blocks[i] = cand2
                        decoded_chars[i - 1] = pattern_to_char[cand1]
                        decoded_chars[i] = pattern_to_char[cand2]
                        break
                    
    def finalization(portion):
        if portion.startswith("A-"):
            portion = portion[2:]
        return portion.rstrip("~")

    # Apply finalization to first 40 decoded characters
    corrected_data = finalization(''.join(decoded_chars[:40]))
    print("🧾 Decoded (Corrected):", corrected_data)
    
    

decode_skj_with_correction("img/skj_20251119_203104.png")

