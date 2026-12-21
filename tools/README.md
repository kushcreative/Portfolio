# Import portfolio PDFs

Run from the checkout in PowerShell with Python 3.10+, Pillow, and Poppler (pdfinfo and pdftoppm on PATH).

    py tools/import-pdfs.py "C:\Users\kusha\Downloads\Pdf Folder"

The default source is the folder shown above. Place one project per PDF inside a folder named for any of the ten service categories. Illustration remains an alias for Illustration Design. Only categories with imported work appear in the galleries. Subfolders are supported. Keep the same file name when revising a project. The embedded PDF title is preferred, with the file name as a fallback. Review titles and artwork before deployment. Use unique names. Ambiguous titles are flagged for review.

Each project gets one shared asset directory and a catalogue entry in projects/data.js. Both Work galleries and the sitemap use those entries. The tool keeps PDF page order, generates a 480px cover and 800/1600/3200px WebP images, and never copies source files into the site. Keep all originals outside the checkout. Source PDFs are read only. Missing inputs never remove entries. The importer checks SHA-256 for unchanged files and compares rendered artwork for duplicates. No deployment runs.

For custom copy and captions, add a key matching the normalized file name to tools/project-notes.json before import. Use SOREVYA as the example. Copy is read on a new or changed PDF. Review multi-page documents manually for project boundaries. When a file contains more than one project, export individual project PDFs into the import tree first and keep the originals elsewhere.

## Reviewed artwork collections

Run the same command above for mixed artwork. The importer scans nested PNG, JPEG, WebP, TIFF, BMP and PDF files. New images are listed for review. Add a stable lowercase project ID under projects in tools/artwork-manifest.json, with title, category, description and ordered sheets. Each sheet has a source-relative file path with forward slashes, page (1 for images), caption and optional alt text. Copy the casa-verde entry as a template. Use a unique ID and the exact service category. Do not edit the generated hashes or sequences during ordinary imports.

For combined PDFs, map each sheet to its one-based page and set renderWidth on the project to match the artwork. Review revised PDF page numbers first, then remove the old file hash under hashes to reprocess the reviewed collection. The original corporate anthology is separately protected by import-pdfs.py. Review any revision to that file and map its sheets before importing. One-project PDFs retain the original workflow.

Run the importer again after review. It checks file hashes and page order, reports duplicate images, retains projects when inputs are missing, and updates the shared catalogue and sitemap. Check both Work pages locally before publication. The tools directory stays outside the deployment.

## Project URLs

The catalogue ID stays tied to the artwork folder. Set an optional unique `slug` on a project to shorten its URL. The import refreshes both variants and the sitemap. After editing a project template or metadata manually, run `py tools/project_routes.py` from the project root and include the generated `projects/routes/` HTML and sitemap with the change.
