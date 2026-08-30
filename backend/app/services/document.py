from pathlib import Path

import pymupdf

SUPPORTED_IMAGE_TYPES = {
    "image/png",
    "image/jpeg",
    "image/webp",
}

def render_pdf_pages(
    file_path: str | Path,
    output_dir: str | Path,
) -> list[Path]:
    """
    Render every PDF page as a PNG image.

    Returns the paths in original page order.
    """

    file_path = Path(file_path)
    output_dir = Path(output_dir)

    output_dir.mkdir(parents=True, exist_ok=True)

    document = pymupdf.open(file_path)

    page_paths: list[Path] = []

    try:
        for page_index, page in enumerate(document):
            pixmap = page.get_pixmap(
                matrix=pymupdf.Matrix(2, 2),
                alpha=False,
            )

            page_path = output_dir / f"page-{page_index + 1}.png"

            pixmap.save(page_path)

            page_paths.append(page_path)

    finally:
        document.close()

    return page_paths


def normalize_document(
    file_path: str | Path,
    mime_type: str,
    output_dir: str | Path,
) -> list[Path]:
    file_path = Path(file_path)

    if mime_type == "application/pdf":
        return render_pdf_pages(
            file_path,
            output_dir,
        )

    if mime_type in SUPPORTED_IMAGE_TYPES:
        return [file_path]

    raise ValueError(
        f"Unsupported file type: {mime_type}"
    )