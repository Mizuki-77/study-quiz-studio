# -*- coding: utf-8 -*-
"""Pure-Python ISO/IEC 18004 QR Code SVG generator (Byte mode, ECC Level M, Versions 1-10)."""

from __future__ import annotations

# GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
_GF_EXP = [0] * 512
_GF_LOG = [0] * 256
_x = 1
for _i in range(255):
    _GF_EXP[_i] = _x
    _GF_LOG[_x] = _i
    _x <<= 1
    if _x & 0x100:
        _x ^= 0x11D
for _i in range(255, 512):
    _GF_EXP[_i] = _GF_EXP[_i - 255]


def _gf_mul(a: int, b: int) -> int:
    if a == 0 or b == 0:
        return 0
    return _GF_EXP[_GF_LOG[a] + _GF_LOG[b]]


def _rs_generator(ec_len: int) -> list[int]:
    poly = [1]
    for i in range(ec_len):
        factor = [1, _GF_EXP[i]]
        nxt = [0] * (len(poly) + 1)
        for j, p in enumerate(poly):
            nxt[j] ^= _gf_mul(p, factor[0])
            nxt[j + 1] ^= _gf_mul(p, factor[1])
        poly = nxt
    return poly


def _rs_remainder(data: list[int], ec_len: int) -> list[int]:
    gen = _rs_generator(ec_len)
    rem = list(data) + [0] * ec_len
    for i in range(len(data)):
        coef = rem[i]
        if coef != 0:
            for j in range(1, len(gen)):
                rem[i + j] ^= _gf_mul(gen[j], coef)
    return rem[len(data) :]


def _rs_syndrome_ok(codeword_block: list[int], ec_len: int) -> bool:
    """Verify a full (data + ec) block evaluates to 0 at all generator roots alpha^0..alpha^(ec_len-1)."""
    for i in range(ec_len):
        root = _GF_EXP[i]
        val = 0
        for byte in codeword_block:
            val = _gf_mul(val, root) ^ byte
        if val != 0:
            return False
    return True


# ECC Level M table for Versions 1..10:
# version: (ec_per_block, g1_blocks, g1_data_cw, g2_blocks, g2_data_cw, alignment_centers)
_VERSION_SPEC: dict[int, tuple[int, int, int, int, int, list[int]]] = {
    1: (10, 1, 16, 0, 0, []),
    2: (16, 1, 28, 0, 0, [6, 18]),
    3: (26, 1, 44, 0, 0, [6, 22]),
    4: (18, 2, 32, 0, 0, [6, 26]),
    5: (24, 2, 43, 0, 0, [6, 30]),
    6: (16, 4, 27, 0, 0, [6, 34]),
    7: (18, 4, 31, 0, 0, [6, 22, 38]),
    8: (22, 2, 38, 2, 39, [6, 24, 42]),
    9: (22, 3, 36, 2, 37, [6, 26, 46]),
    10: (26, 4, 43, 1, 44, [6, 28, 50]),
}


def _select_version(byte_len: int) -> int:
    for v in range(1, 11):
        _, g1b, g1d, g2b, g2d, _ = _VERSION_SPEC[v]
        total_data_cw = g1b * g1d + g2b * g2d
        count_bits = 8 if v <= 9 else 16
        needed_bits = 4 + count_bits + byte_len * 8
        if needed_bits <= total_data_cw * 8:
            return v
    raise ValueError(f"QR payload too long ({byte_len} bytes; max 213 bytes for V10-M)")


def _build_codewords(payload: bytes, version: int) -> tuple[list[int], list[list[int]], int]:
    ec_len, g1b, g1d, g2b, g2d, _ = _VERSION_SPEC[version]
    total_data_cw = g1b * g1d + g2b * g2d

    bits: list[int] = []

    def append_bits(val: int, length: int) -> None:
        for shift in range(length - 1, -1, -1):
            bits.append((val >> shift) & 1)

    # Mode indicator: Byte mode = 0100
    append_bits(0b0100, 4)
    count_bits = 8 if version <= 9 else 16
    append_bits(len(payload), count_bits)
    for b in payload:
        append_bits(b, 8)

    max_bits = total_data_cw * 8
    term = min(4, max_bits - len(bits))
    append_bits(0, term)
    while len(bits) % 8 != 0:
        bits.append(0)

    data_cw: list[int] = []
    for i in range(0, len(bits), 8):
        byte = 0
        for j in range(8):
            byte = (byte << 1) | bits[i + j]
        data_cw.append(byte)

    pad_bytes = (0xEC, 0x11)
    pad_idx = 0
    while len(data_cw) < total_data_cw:
        data_cw.append(pad_bytes[pad_idx & 1])
        pad_idx += 1

    # Split into blocks and compute RS ECC
    data_blocks: list[list[int]] = []
    ec_blocks: list[list[int]] = []
    full_blocks: list[list[int]] = []
    offset = 0
    for count, size in ((g1b, g1d), (g2b, g2d)):
        for _ in range(count):
            blk = data_cw[offset : offset + size]
            offset += size
            ec = _rs_remainder(blk, ec_len)
            data_blocks.append(blk)
            ec_blocks.append(ec)
            full_blocks.append(blk + ec)

    interleaved: list[int] = []
    max_d = max(len(b) for b in data_blocks)
    for i in range(max_d):
        for blk in data_blocks:
            if i < len(blk):
                interleaved.append(blk[i])
    for i in range(ec_len):
        for ec in ec_blocks:
            interleaved.append(ec[i])

    return interleaved, full_blocks, ec_len


def _format_bits(mask: int) -> int:
    # ECC Level M = 00
    data = (0b00 << 3) | (mask & 0b111)
    rem = data << 10
    for shift in range(14, 9, -1):
        if rem & (1 << shift):
            rem ^= 0x537 << (shift - 10)
    return ((data << 10) | rem) ^ 0x5412


def _version_bits(version: int) -> int:
    rem = version << 12
    for shift in range(17, 11, -1):
        if rem & (1 << shift):
            rem ^= 0x1F25 << (shift - 12)
    return (version << 12) | rem


def _make_base_matrix(version: int) -> tuple[list[list[int]], list[list[bool]]]:
    size = 21 + 4 * (version - 1)
    mat = [[0] * size for _ in range(size)]
    func = [[False] * size for _ in range(size)]

    def set_func(r: int, c: int, val: int) -> None:
        if 0 <= r < size and 0 <= c < size:
            mat[r][c] = val
            func[r][c] = True

    # Finder patterns + separators
    for fr, fc in ((0, 0), (0, size - 7), (size - 7, 0)):
        for dr in range(-1, 8):
            for dc in range(-1, 8):
                r, c = fr + dr, fc + dc
                if not (0 <= r < size and 0 <= c < size):
                    continue
                if 0 <= dr <= 6 and 0 <= dc <= 6:
                    border = dr in (0, 6) or dc in (0, 6)
                    center = 2 <= dr <= 4 and 2 <= dc <= 4
                    set_func(r, c, 1 if (border or center) else 0)
                else:
                    set_func(r, c, 0)

    # Timing patterns
    for i in range(8, size - 8):
        bit = 1 if (i % 2 == 0) else 0
        if not func[6][i]:
            set_func(6, i, bit)
        if not func[i][6]:
            set_func(i, 6, bit)

    # Alignment patterns
    centers = _VERSION_SPEC[version][5]
    for r0 in centers:
        for c0 in centers:
            if func[r0][c0]:
                continue
            for dr in range(-2, 3):
                for dc in range(-2, 3):
                    d = max(abs(dr), abs(dc))
                    set_func(r0 + dr, c0 + dc, 1 if d != 1 else 0)

    # Reserve format info areas
    for i in range(9):
        if not func[8][i]:
            set_func(8, i, 0)
        if not func[i][8]:
            set_func(i, 8, 0)
    for i in range(8):
        set_func(8, size - 1 - i, 0)
        set_func(size - 1 - i, 8, 0)

    # Dark module
    set_func(4 * version + 9, 8, 1)

    # Version info for V7..V10
    if version >= 7:
        vbits = _version_bits(version)
        for i in range(18):
            bit = (vbits >> i) & 1
            r = i // 3
            c = size - 11 + (i % 3)
            set_func(r, c, bit)
            set_func(c, r, bit)

    return mat, func


def _apply_format(mat: list[list[int]], mask: int) -> None:
    size = len(mat)
    fb = _format_bits(mask)
    coords1 = [
        (8, 0), (8, 1), (8, 2), (8, 3), (8, 4), (8, 5), (8, 7), (8, 8),
        (7, 8), (5, 8), (4, 8), (3, 8), (2, 8), (1, 8), (0, 8),
    ]
    coords2 = [
        (size - 1, 8), (size - 2, 8), (size - 3, 8), (size - 4, 8),
        (size - 5, 8), (size - 6, 8), (size - 7, 8),
        (8, size - 8), (8, size - 7), (8, size - 6), (8, size - 5),
        (8, size - 4), (8, size - 3), (8, size - 2), (8, size - 1),
    ]
    for i in range(15):
        bit = (fb >> (14 - i)) & 1
        r1, c1 = coords1[i]
        r2, c2 = coords2[i]
        mat[r1][c1] = bit
        mat[r2][c2] = bit


def _place_data(mat: list[list[int]], func: list[list[bool]], codewords: list[int]) -> None:
    size = len(mat)
    bit_stream: list[int] = []
    for cw in codewords:
        for shift in range(7, -1, -1):
            bit_stream.append((cw >> shift) & 1)

    idx = 0
    col = size - 1
    upward = True
    while col > 0:
        if col == 6:
            col -= 1
        rows = range(size - 1, -1, -1) if upward else range(size)
        for r in rows:
            for dc in (0, -1):
                c = col + dc
                if not func[r][c]:
                    mat[r][c] = bit_stream[idx] if idx < len(bit_stream) else 0
                    idx += 1
        col -= 2
        upward = not upward


def _mask_cond(mask: int, r: int, c: int) -> bool:
    if mask == 0:
        return (r + c) % 2 == 0
    if mask == 1:
        return r % 2 == 0
    if mask == 2:
        return c % 3 == 0
    if mask == 3:
        return (r + c) % 3 == 0
    if mask == 4:
        return (r // 2 + c // 3) % 2 == 0
    if mask == 5:
        return ((r * c) % 2 + (r * c) % 3) == 0
    if mask == 6:
        return (((r * c) % 2 + (r * c) % 3) % 2) == 0
    return (((r + c) % 2 + (r * c) % 3) % 2) == 0


def _penalty(mat: list[list[int]]) -> int:
    size = len(mat)
    score = 0
    # Rule 1: adjacent modules in row/col
    for r in range(size):
        run_color = mat[r][0]
        run_len = 1
        for c in range(1, size):
            if mat[r][c] == run_color:
                run_len += 1
            else:
                if run_len >= 5:
                    score += 3 + (run_len - 5)
                run_color = mat[r][c]
                run_len = 1
        if run_len >= 5:
            score += 3 + (run_len - 5)
    for c in range(size):
        run_color = mat[0][c]
        run_len = 1
        for r in range(1, size):
            if mat[r][c] == run_color:
                run_len += 1
            else:
                if run_len >= 5:
                    score += 3 + (run_len - 5)
                run_color = mat[r][c]
                run_len = 1
        if run_len >= 5:
            score += 3 + (run_len - 5)
    # Rule 2: 2x2 blocks
    for r in range(size - 1):
        for c in range(size - 1):
            v = mat[r][c]
            if v == mat[r][c + 1] == mat[r + 1][c] == mat[r + 1][c + 1]:
                score += 3
    # Rule 3: finder-like patterns
    pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0]
    pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1]
    for r in range(size):
        row = mat[r]
        for c in range(size - 10):
            seg = row[c : c + 11]
            if seg == pat1 or seg == pat2:
                score += 40
    for c in range(size):
        for r in range(size - 10):
            seg = [mat[r + k][c] for k in range(11)]
            if seg == pat1 or seg == pat2:
                score += 40
    # Rule 4: dark ratio
    dark = sum(sum(row) for row in mat)
    total = size * size
    ratio_diff = abs((dark * 100 // total) - 50) // 5
    score += ratio_diff * 10
    return score


def encode_qr_matrix(text: str) -> list[list[int]]:
    payload = text.encode("utf-8")
    version = _select_version(len(payload))
    codewords, _, _ = _build_codewords(payload, version)
    base, func = _make_base_matrix(version)
    _place_data(base, func, codewords)

    best_mat = None
    best_pen = 10**9
    size = len(base)
    for mask in range(8):
        cand = [row[:] for row in base]
        for r in range(size):
            for c in range(size):
                if not func[r][c] and _mask_cond(mask, r, c):
                    cand[r][c] ^= 1
        _apply_format(cand, mask)
        pen = _penalty(cand)
        if pen < best_pen:
            best_pen = pen
            best_mat = cand
    assert best_mat is not None
    return best_mat


def make_qr_svg(text: str, box_size: int = 6, border: int = 3) -> str:
    mat = encode_qr_matrix(text)
    size = len(mat)
    total = (size + border * 2) * box_size
    rects: list[str] = []
    for r, row in enumerate(mat):
        y = (r + border) * box_size
        c = 0
        while c < size:
            if row[c]:
                start = c
                while c < size and row[c]:
                    c += 1
                w = (c - start) * box_size
                x = (start + border) * box_size
                rects.append(f'<rect x="{x}" y="{y}" width="{w}" height="{box_size}"/>')
            else:
                c += 1
    body = "".join(rects)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {total} {total}" '
        f'width="{total}" height="{total}" shape-rendering="crispEdges">'
        f'<rect width="100%" height="100%" fill="#ffffff"/>'
        f'<g fill="#111827">{body}</g></svg>'
    )


def verify_qr_rs(text: str) -> tuple[bool, int, int]:
    """Verify Reed-Solomon syndromes for all blocks of encoded text."""
    payload = text.encode("utf-8")
    version = _select_version(len(payload))
    _, full_blocks, ec_len = _build_codewords(payload, version)
    ok = all(_rs_syndrome_ok(blk, ec_len) for blk in full_blocks)
    return ok, version, len(full_blocks)
