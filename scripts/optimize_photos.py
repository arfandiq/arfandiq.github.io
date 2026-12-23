#!/usr/bin/env python3
"""Make light WebP copies of every photo in assets/web. Originals are never changed.

Needs Pillow: python3 -m pip install pillow
Without the copies the site still works, it just loads the original files.
"""
import io
import build

SIZES = {'l': (1600, 80), 's': (720, 76)}

def main():
    try:
        from PIL import Image, ImageCms, ImageOps
    except ImportError:
        raise SystemExit('Pillow is not installed. Run: python3 -m pip install pillow')
    target = build.ROOT / build.WEB_FOLDER
    target.mkdir(parents=True, exist_ok=True)
    keep, made = set(), 0
    images = [p for p in sorted((build.ROOT / 'assets/photos').rglob('*')) if p.is_file() and p.suffix.lower() in build.IMAGE_EXTENSIONS]
    for path in images:
        for size, (width, quality) in SIZES.items():
            name = build.web_name(path, size)
            keep.add(name)
            if (target / name).exists():
                continue
            with Image.open(path) as opened:
                image = ImageOps.exif_transpose(opened)
                profile = image.info.get('icc_profile')
                image = image.convert('RGBA' if 'A' in image.getbands() and image.getchannel('A').getextrema()[0] < 255 else 'RGB')
                if profile:
                    try:
                        image = ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile('sRGB'))
                    except ImageCms.PyCMSError:
                        pass
                image.thumbnail((width, width), Image.LANCZOS)
                image.save(target / name, 'WEBP', quality=quality, method=5)
            made += 1
    old = [p for p in target.glob('*.webp') if p.name not in keep]
    for path in old:
        path.unlink()
    total = sum(p.stat().st_size for p in target.glob('*.webp')) / 1e6
    print(f'{len(images)} photos, {made} new light copies, {len(old)} old copies removed, {total:.1f} MB in {build.WEB_FOLDER}.')

if __name__ == '__main__':
    main()
