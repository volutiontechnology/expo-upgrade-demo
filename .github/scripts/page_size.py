"""Check that every 64-bit native library in an APK is built for 16 KB memory pages. Usage: page_size.py <apk>"""
import struct
import sys
import zipfile

bad, seen = [], 0
with zipfile.ZipFile(sys.argv[1]) as apk:
    for name in apk.namelist():
        if not name.endswith('.so') or not name.startswith(('lib/arm64-v8a/', 'lib/x86_64/')):
            continue
        data = apk.read(name)
        table, = struct.unpack_from('<Q', data, 32)
        size, count = struct.unpack_from('<HH', data, 54)
        aligns = [struct.unpack_from('<Q', data, table + i * size + 48)[0]
                  for i in range(count) if struct.unpack_from('<I', data, table + i * size)[0] == 1]
        seen += 1
        if min(aligns) < 16384:
            bad.append(name)
print(f'16 KB pages: {seen - len(bad)} of {seen} 64-bit libraries ready', *bad, sep='\n  ')
