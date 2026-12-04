import re
import os
from typing import List, Dict, Any, Tuple
import pdfplumber
import pypdf

# Document metadata registry: provides friendly title, scope, region and document type
DOC_REGISTRY = {
    "Regulamin-Przewozu-RPR-obowiązujący-od-1-września-2026-r-.pdf": {
        "title": "Regulamin Przewozu (RPR) POLREGIO",
        "scope": "Ogólnokrajowy (POLREGIO S.A.)",
        "region": "Polska (cała sieć)",
        "type": "Regulamin Przewozu (RPR)"
    },
    "Taryfa-przewozowa-TPR-obowiązująca-od-1-września-2026-r-.pdf": {
        "title": "Taryfa Przewozowa (TPR) POLREGIO",
        "scope": "Ogólnokrajowy (POLREGIO S.A.) - Tabele opłat, cenniki i warunki taryfowe",
        "region": "Polska (cała sieć)",
        "type": "Taryfa Przewozowa (TPR)"
    },
    "Regulamin-Kolejowych-Przewozów-Pasażerskich-Samorządu-Województwa-Wielkopolskiego---od-19-06-2026-r-.pdf": {
        "title": "Regulamin Kolejowych Przewozów Pasażerskich Samorządu Województwa Wielkopolskiego",
        "scope": "Województwo Wielkopolskie (Koleje Wielkopolskie oraz pociągi POLREGIO na terenie woj. wielkopolskiego)",
        "region": "Województwo Wielkopolskie",
        "type": "Regulamin Regionalny (Wielkopolska)"
    },
    "Tabela-uprawnień-do-ulgowych-przejazdów-koleją-w-komunikacji-krajowej-ważna-od-03-03-2025-r-.pdf": {
        "title": "Tabela uprawnień do ulgowych przejazdów koleją w komunikacji krajowej (ulgi ustawowe)",
        "scope": "Ogólnokrajowy (wszystkie kolejowe przewozy pasażerskie w Polsce)",
        "region": "Polska (cała sieć)",
        "type": "Tabela Ulg Ustawowych"
    },
    "Regulamin-mPOLREGIO-obowiązujący-od-01-02-2026-r-.pdf": {
        "title": "Regulamin świadczenia usług w ramach aplikacji mPOLREGIO i serwisu polregio.pl",
        "scope": "Aplikacja mobilna mPOLREGIO i portal polregio.pl (zakup biletów, zwroty, reklamacje cyfrowe)",
        "region": "Polska (kanały cyfrowe)",
        "type": "Regulamin Aplikacji Mobilnej"
    },
    "Regulamin-sprzedaży-przez-Jakdojade-biletów-na-przejazd-pociągami-POLREGIO-ważny-od-1-lipca-2026-r-.pdf": {
        "title": "Regulamin sprzedaży biletów POLREGIO przez aplikację Jakdojade",
        "scope": "Zakup biletów POLREGIO w aplikacji Jakdojade",
        "region": "Polska (Jakdojade)",
        "type": "Regulamin Sprzedaży Partnerskiej"
    },
    "ROZPORZĄDZENIE-PARLAMENTU-EUROPEJSKIEGO-I-RADY-UE-2021-782-z-dnia-29-kwietnia-2021-r-dotyczące-praw-i-obowiązków-pasażerów-w-ruchu-kolejowym-obowiązuje-od-07-06-2023-r-.pdf": {
        "title": "Rozporządzenie PE i Rady (UE) 2021/782 o prawach i obowiązkach pasażerów w ruchu kolejowym",
        "scope": "Prawo Unii Europejskiej (prawa pasażera, odszkodowania za opóźnienia, asysta dla niepełnosprawnych)",
        "region": "Unia Europejska / Polska",
        "type": "Rozporządzenie Unijne"
    },
    "Ustawa---Prawo-przewozowe.pdf": {
        "title": "Ustawa z dnia 15 listopada 1984 r. Prawo przewozowe (tekst jednolity)",
        "scope": "Prawo krajowe RP (zasady przewozu osób i rzeczy, odpowiedzialność przewoźnika, reklamacje)",
        "region": "Polska",
        "type": "Ustawa Sejmu RP"
    },
    "Zasady-i-warunki-stosowania-Wspólnego-Biletu-ZW-WB-od-3-lipca-2025-r-.pdf": {
        "title": "Zasady i warunki stosowania Wspólnego Biletu (ZW-WB)",
        "scope": "Ogólnokrajowy (przejazdy łączone POLREGIO, PKP Intercity, SKM, Koleje Mazowieckie i inni)",
        "region": "Polska",
        "type": "Wspólny Bilet"
    },
    "SCIC-EWT-Szczegółowe-warunki-międzynarodowego-przewozu-na-podstawie-biletów-stosowanych-w-komunikacji-Wschód-Zachód-od-14-12-2025.pdf": {
        "title": "Warunki międzynarodowego przewozu SCIC-EWT (Komunikacja Wschód-Zachód)",
        "scope": "Komunikacja międzynarodowa kolejowa Wschód-Zachód",
        "region": "Międzynarodowy",
        "type": "Regulamin Międzynarodowy"
    },
    "Warunki-korzystania-z-Eurail-oraz-Interrail-2026.pdf": {
        "title": "Warunki korzystania z biletów Eurail oraz Interrail w pociągach POLREGIO",
        "scope": "Bilety Eurail i Interrail honorowane w pociągach REGIO i interREGIO",
        "region": "Polska / Europa",
        "type": "Bilety Międzynarodowe"
    },
    "linie-8302-gueltig-von-20.12.2025-bis-06.04.2026-2-3.pdf": {
        "title": "Warunki taryfowe i rozkład dla transgranicznej linii 8302 (Polska - Niemcy)",
        "scope": "Linia graniczna 8302 Polska - Niemcy",
        "region": "Polska - Niemcy",
        "type": "Linia Transgraniczna"
    },
    "linie-8302-gueltig-von-20.12.2025-bis-06.04.2026-2-4.pdf": {
        "title": "Warunki taryfowe i rozkład dla transgranicznej linii 8302 (Polska - Niemcy wariant 2)",
        "scope": "Linia graniczna 8302 Polska - Niemcy",
        "region": "Polska - Niemcy",
        "type": "Linia Transgraniczna"
    },
    "tekst-jednolity-tpr-od-14122025-r-całosć.pdf": {
        "title": "Taryfa Przewozowa (TPR) POLREGIO - Tekst jednolity z 14.12.2025",
        "scope": "Ogólnokrajowy (POLREGIO S.A.) - Poprzednia wersja taryfy",
        "region": "Polska (cała sieć)",
        "type": "Archiwum Taryfowe"
    }
}

# Structural regex patterns
RE_DZIAL = re.compile(r"^\s*(DZIAŁ\s+[IVXLCDM\d]+[^\n]*)", re.IGNORECASE)
RE_CZESC = re.compile(r"^\s*(CZĘŚĆ\s+[IVXLCDM\d]+[^\n]*)", re.IGNORECASE)
RE_ROZDZIAL = re.compile(r"^\s*(ROZDZIAŁ\s+\d+[^\n]*)", re.IGNORECASE)
RE_PARAGRAF = re.compile(r"^\s*(§\s*\d+[a-z]?\.?[^\n]*)", re.IGNORECASE)
RE_ARTYKUL = re.compile(r"^\s*(Art(?:ykuł|\.)\s*\d+[a-z]?\.?[^\n]*)", re.IGNORECASE)
RE_TABELA = re.compile(r"^\s*(TABELA\s+(?:Nr\s*)?\d+[^\n]*)", re.IGNORECASE)
RE_NUM_SECTION = re.compile(r"^\s*(\d{1,2}\.\s+[A-ZŁŚĆŻŹÓ][A-Za-z0-9\s,\-–—\?\/]{3,60})$")
RE_SUB_NUM_SECTION = re.compile(r"^\s*(\d{1,2}\.\d{1,2}\.?\s+[A-ZŁŚĆŻŹÓ][A-Za-z0-9\s,\-–—\?\/]{3,60})$")

# TOC & Revision indicators
RE_TOC_START = re.compile(r"^\s*(?:SPIS\s+TREŚCI|Spis\s+treści|ZMIANY\s+REGULAMINU|WYKAZ\s+ZMIAN)\b", re.IGNORECASE)
RE_TOC_LINE = re.compile(r"(?:\.{3,}|\s{4,})\s*\d+$")

def get_doc_meta(filename: str) -> Dict[str, str]:
    if filename in DOC_REGISTRY:
        return DOC_REGISTRY[filename]
    clean_name = filename.replace(".pdf", "").replace("-", " ").replace("_", " ")
    return {
        "title": clean_name,
        "scope": "POLREGIO",
        "region": "Polska",
        "type": "Dokument Kolejowy"
    }

def clean_text_line(line: str) -> str:
    line = line.strip()
    line = re.sub(r"[ \t]+", " ", line)
    return line

def extract_pages_text(file_path: str) -> List[Tuple[int, str]]:
    """
    Extracts text per page from PDF using pypdf and pdfplumber with hybrid comparison,
    guaranteeing maximum character fidelity even if font encodings differ.
    """
    pypdf_pages = []
    try:
        reader = pypdf.PdfReader(file_path)
        for idx, page in enumerate(reader.pages):
            pypdf_pages.append((idx + 1, page.extract_text() or ""))
    except Exception:
        pass

    plumber_pages = []
    try:
        with pdfplumber.open(file_path) as pdf:
            for idx, page in enumerate(pdf.pages):
                plumber_pages.append((idx + 1, page.extract_text() or ""))
    except Exception:
        pass

    if not plumber_pages:
        return pypdf_pages
    if not pypdf_pages:
        return plumber_pages

    # Hybrid per-page selection: pick whichever extractor yielded more text per page
    combined = []
    for (idx_p, txt_p), (idx_l, txt_l) in zip(pypdf_pages, plumber_pages):
        best_txt = txt_p if len(txt_p.strip()) >= len(txt_l.strip()) else txt_l
        combined.append((idx_p, best_txt))
    return combined

def format_breadcrumb(doc_meta: Dict[str, str], dzial: str, rozdzial: str, current_unit: str, pages: List[int]) -> str:
    header_lines = [
        f"[DOKUMENT: {doc_meta['title']}]",
        f"[ZAKRES: {doc_meta['scope']} | REGION: {doc_meta['region']}]"
    ]
    if dzial:
        header_lines.append(f"[DZIAŁ: {dzial}]")
    if rozdzial:
        header_lines.append(f"[ROZDZIAŁ: {rozdzial}]")
    if current_unit:
        header_lines.append(f"[JEDNOSTKA: {current_unit}]")
        
    if pages:
        if len(pages) == 1:
            header_lines.append(f"[STRONA: {pages[0]}]")
        else:
            header_lines.append(f"[STRONY: {min(pages)}-{max(pages)}]")
            
    return "\n".join(header_lines) + "\n\n"

def split_large_section(text: str, max_chunk_len: int = 1500) -> List[str]:
    if len(text) <= max_chunk_len:
        return [text]

    sub_parts = re.split(r"\n(?=(?:\d+\.|\d+\)|\([a-z]\))\s+)", text)
    chunks = []
    current_acc = ""

    for part in sub_parts:
        part = part.strip()
        if not part:
            continue
        if len(current_acc) + len(part) + 1 <= max_chunk_len:
            current_acc = f"{current_acc}\n{part}" if current_acc else part
        else:
            if current_acc:
                chunks.append(current_acc.strip())
            current_acc = part

    if current_acc:
        chunks.append(current_acc.strip())

    return chunks or [text]

def parse_pdf_to_chunks(file_path: str, max_chunk_len: int = 1400) -> List[str]:
    filename = os.path.basename(file_path)
    meta = get_doc_meta(filename)
    pages_data = extract_pages_text(file_path)

    current_dzial = ""
    current_rozdzial = ""
    current_unit = ""
    current_lines = []
    current_pages = set()

    all_chunks: List[str] = []
    in_toc_mode = False

    def flush_unit():
        nonlocal current_lines, current_pages, current_unit
        raw_text = "\n".join(current_lines).strip()
        
        # Substantive check: must have enough text beyond just a single header line
        lines_count = len([l for l in current_lines if l.strip()])
        if not raw_text or len(raw_text) < 60 or lines_count <= 1:
            current_lines = []
            current_pages = set()
            return

        sub_chunks = split_large_section(raw_text, max_chunk_len=max_chunk_len)
        breadcrumb = format_breadcrumb(meta, current_dzial, current_rozdzial, current_unit, sorted(list(current_pages)))

        for sc in sub_chunks:
            # Ensure each piece has meaningful content
            if len(sc.strip()) > 30:
                chunk_with_header = breadcrumb + sc
                all_chunks.append(chunk_with_header)

        current_lines = []
        current_pages = set()

    for page_num, page_text in pages_data:
        raw_lines = page_text.split("\n")
        
        for line in raw_lines:
            line_clean = clean_text_line(line)
            if not line_clean:
                continue

            # Auto-exit TOC mode after page 4
            if in_toc_mode and page_num > 4:
                in_toc_mode = False

            # Detect start of table of contents or change logs
            if page_num <= 4 and RE_TOC_START.match(line_clean):
                in_toc_mode = True
                continue

            # Check if line matches TOC line (dotted or multiple spaces ending in page number)
            if in_toc_mode:
                if RE_TOC_LINE.search(line_clean):
                    continue
                # If we encounter substantive text or first actual chapter with content, exit TOC
                if (RE_ROZDZIAL.match(line_clean) or RE_DZIAL.match(line_clean) or RE_CZESC.match(line_clean) or RE_NUM_SECTION.match(line_clean)):
                    in_toc_mode = False

            if in_toc_mode:
                continue

            # Check for Dział / Część
            m_dzial = RE_DZIAL.match(line_clean) or RE_CZESC.match(line_clean)
            if m_dzial:
                flush_unit()
                current_dzial = m_dzial.group(1).strip()
                continue

            # Check for Rozdział
            m_rozdzial = RE_ROZDZIAL.match(line_clean)
            if m_rozdzial:
                flush_unit()
                current_rozdzial = m_rozdzial.group(1).strip()
                continue

            # Check for Paragraf (§)
            m_paragraf = RE_PARAGRAF.match(line_clean)
            if m_paragraf:
                flush_unit()
                current_unit = m_paragraf.group(1).strip()
                current_lines.append(line_clean)
                current_pages.add(page_num)
                continue

            # Check for Artykuł (Art.)
            m_art = RE_ARTYKUL.match(line_clean)
            if m_art:
                flush_unit()
                current_unit = m_art.group(1).strip()
                current_lines.append(line_clean)
                current_pages.add(page_num)
                continue

            # Check for Tabela
            m_tab = RE_TABELA.match(line_clean)
            if m_tab:
                flush_unit()
                current_unit = m_tab.group(1).strip()
                current_lines.append(line_clean)
                current_pages.add(page_num)
                continue

            # Check for Numbered Section Header (e.g. 1. DEFINICJE, 4. Bilet Pass)
            m_num = RE_NUM_SECTION.match(line_clean)
            if m_num and len(line_clean) < 65:
                flush_unit()
                current_unit = m_num.group(1).strip()
                current_lines.append(line_clean)
                current_pages.add(page_num)
                continue

            # Regular content line
            current_lines.append(line_clean)
            current_pages.add(page_num)

            # Safeguard: if accumulated lines exceed max length, flush unit
            if len("\n".join(current_lines)) > max_chunk_len:
                flush_unit()

    # Final flush
    flush_unit()

    # Fallback if document had no formal sections (e.g. short tables or unformatted PDFs)
    if not all_chunks:
        full_text = "\n".join(p[1] for p in pages_data).strip()
        if full_text:
            parts = split_large_section(full_text, max_chunk_len=max_chunk_len)
            breadcrumb = format_breadcrumb(meta, "", "", "Treść ogólna", [1])
            for p in parts:
                if len(p.strip()) > 30:
                    all_chunks.append(breadcrumb + p)

    return all_chunks
