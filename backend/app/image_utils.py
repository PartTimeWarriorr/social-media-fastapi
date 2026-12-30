import uuid
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps


@dataclass
class ImageSettings:
    size: tuple[int, int]
    path: Path


class ImageType:
    PROFILE_PIC = "profile_pic"
    POST_IMAGE = "post_image"
    GROUP_PIC = "group_pic"


IMAGE_SETTINGS: dict[ImageType, ImageSettings] = {
    ImageType.PROFILE_PIC: ImageSettings(
        size=(300, 300), path=Path("media/profile_pics")
    ),
    ImageType.POST_IMAGE: ImageSettings(
        size=(1900, 1900), path=Path("media/post_images")
    ),
    ImageType.GROUP_PIC: ImageSettings(size=(300, 300), path=Path("media/group_pics")),
}


def process_image(content: bytes, image_type: ImageType):
    with Image.open(BytesIO(content)) as original:
        img = ImageOps.exif_transpose(original)
        img = ImageOps.fit(
            img, IMAGE_SETTINGS[image_type].size, method=Image.Resampling.LANCZOS
        )

        if img.mode in ("RGBA", "LA", "P"):
            img = img.convert("RGB")

        filename = f"{uuid.uuid4().hex}.jpg"
        filepath = IMAGE_SETTINGS[image_type].path / filename

        IMAGE_SETTINGS[image_type].path.mkdir(parents=True, exist_ok=True)

        img.save(filepath, "JPEG", quality=85, optimize=True)

    return filename


def delete_image(filename: str | None, image_type: ImageType) -> None:
    if filename is None:
        return

    filepath = IMAGE_SETTINGS[image_type].path / filename
    if filepath.exists():
        filepath.unlink()


async def cleanup_all_images():
    media_folder = Path("media")
    for subfolder in media_folder.iterdir():
        for file_path in subfolder.iterdir():
            if file_path.exists():
                file_path.unlink()
