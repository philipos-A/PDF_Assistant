import json

import pytest

from app.storage import DocumentNotFound, DocumentStore


def test_save_and_read_back(tmp_path):
    store = DocumentStore(tmp_path / "docs")
    meta = store.save(b"%PDF-1.7 data", "paper.pdf", page_count=4)

    assert store.get_pdf_bytes(meta.doc_id) == b"%PDF-1.7 data"
    loaded = store.get_meta(meta.doc_id)
    assert loaded == meta
    assert loaded.size_bytes == len(b"%PDF-1.7 data")
    assert loaded.page_count == 4


def test_creates_root_directory(tmp_path):
    root = tmp_path / "a" / "b"
    DocumentStore(root)
    assert root.is_dir()


def test_meta_file_is_valid_json(tmp_path):
    store = DocumentStore(tmp_path)
    meta = store.save(b"%PDF-", "x.pdf", page_count=1)
    raw = json.loads((tmp_path / f"{meta.doc_id}.json").read_text())
    assert raw["filename"] == "x.pdf"


@pytest.mark.parametrize("bad_id", ["", "../etc/passwd", "ABC", "0" * 31, "g" * 32, "0" * 33])
def test_invalid_ids_are_not_found(tmp_path, bad_id):
    store = DocumentStore(tmp_path)
    with pytest.raises(DocumentNotFound):
        store.get_meta(bad_id)
    with pytest.raises(DocumentNotFound):
        store.get_pdf_bytes(bad_id)


def test_missing_valid_id_is_not_found(tmp_path):
    store = DocumentStore(tmp_path)
    with pytest.raises(DocumentNotFound):
        store.get_pdf_bytes("0" * 32)
