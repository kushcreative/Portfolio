# Import portfolio PDFs

Run from the checkout in PowerShell with Python 3.10+, Pillow, and Poppler (pdfinfo and pdftoppm on PATH).

    py tools/import-pdfs.py "C:\Users\kusha\Downloads\Pdf Folder"

The default source is the folder shown above. Place one project per PDF inside a folder named for any of the ten service categories. Illustration remains an alias for Illustration Design. Only categories with imported work appear in the galleries. Subfolders are supported. Keep the same file name when revising a project. The embedded PDF title is preferred, with the file name as a fallback. Review titles and artwork before deployment. Use unique names. Ambiguous titles are flagged for review.

Each project gets one shared asset directory and a catalogue entry in projects/data.js. Both Work galleries and the sitemap use those entries. The tool keeps PDF page order, generates a 480px cover and 800/1600/3200px WebP images, and never copies source files into the site. Keep all originals outside the checkout. Source PDFs are read only. Missing inputs never remove entries. The importer checks SHA-256 for unchanged files and compares rendered artwork for duplicates. No deployment runs.

For custom copy and captions, add a key matching the normalized file name to tools/project-notes.json before import. Use SOREVYA as the example. Copy is read on a new or changed PDF. Review multi-page documents manually for project boundaries. When a file contains more than one project, export individual project PDFs into the import tree first and keep the originals elsewhere.
