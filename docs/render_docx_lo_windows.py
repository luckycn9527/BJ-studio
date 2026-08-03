"""Windows launcher for the repository DOCX renderer.

LibreOffice on this workstation provides a console-aware ``soffice.com``.
The generic renderer invokes ``soffice`` and can resolve the GUI executable,
which returns before conversion is complete. This launcher keeps the canonical
renderer logic and redirects only that executable lookup.
"""

import subprocess

import render_docx_windows as renderer


SOFFICE_COM = r"C:\Program Files\LibreOffice\program\soffice.com"
_ORIGINAL_RUN = subprocess.run


def _run_with_console_soffice(args, *pargs, **kwargs):
    if isinstance(args, list) and args and args[0] == "soffice":
        args = [SOFFICE_COM, *args[1:]]
    return _ORIGINAL_RUN(args, *pargs, **kwargs)


renderer.subprocess.run = _run_with_console_soffice


if __name__ == "__main__":
    renderer.main()
