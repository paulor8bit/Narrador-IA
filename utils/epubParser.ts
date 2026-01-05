import JSZip from 'https://esm.sh/jszip@3.10.1';
import { Chapter, ChapterStatus } from '../types';

export async function parseFile(file: File): Promise<Chapter[]> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'txt') {
    const text = await file.text();
    return [{
      id: 'txt-1',
      title: 'Texto Completo',
      content: text,
      status: ChapterStatus.IDLE,
      audioBlob: null,
      progress: 0
    }];
  } else if (extension === 'epub') {
    return await parseEpub(file);
  } else {
    throw new Error('Formato não suportado. Use .txt ou .epub');
  }
}

async function parseEpub(file: File): Promise<Chapter[]> {
  try {
    const zip = await JSZip.loadAsync(file);
    
    // 1. Find the container.xml to locate the OPF
    const containerFile = zip.file("META-INF/container.xml");
    let opfPath = "";
    
    if (containerFile) {
        const containerXml = await containerFile.async("string");
        const parser = new DOMParser();
        const doc = parser.parseFromString(containerXml, "application/xml");
        const rootfile = doc.querySelector("rootfile");
        if (rootfile) {
            opfPath = rootfile.getAttribute("full-path") || "";
        }
    }

    if (!opfPath) {
        const files = Object.keys(zip.files);
        opfPath = files.find(f => f.endsWith('.opf')) || "";
    }

    if (!opfPath) throw new Error("Estrutura EPUB inválida (OPF não encontrado).");

    // 2. Parse OPF to get the spine
    const opfFile = zip.file(opfPath);
    if (!opfFile) throw new Error("Arquivo OPF não encontrado.");
    
    const opfXml = await opfFile.async("string");
    const opfParser = new DOMParser();
    const opfDoc = opfParser.parseFromString(opfXml, "application/xml");
    
    const manifestItems = Array.from(opfDoc.querySelectorAll("manifest > item"));
    const idToHref: Record<string, string> = {};
    manifestItems.forEach(item => {
        idToHref[item.getAttribute("id") || ""] = item.getAttribute("href") || "";
    });

    const spineItems = Array.from(opfDoc.querySelectorAll("spine > itemref"));
    const orderedHrefs = spineItems.map(item => idToHref[item.getAttribute("idref") || ""]).filter(Boolean);

    const opfDir = opfPath.substring(0, opfPath.lastIndexOf('/') + 1);

    const chapters: Chapter[] = [];
    let index = 0;

    // 3. Iterate through spine and extract individual chapters
    for (const href of orderedHrefs) {
        const fullPath = opfDir + href;
        const chapterFile = zip.file(fullPath);
        
        if (chapterFile) {
            const htmlContent = await chapterFile.async("string");
            const chapterDoc = new DOMParser().parseFromString(htmlContent, "text/html");
            
            // Try to find a title
            let title = chapterDoc.querySelector('h1')?.innerText?.trim() 
                     || chapterDoc.querySelector('h2')?.innerText?.trim()
                     || chapterDoc.querySelector('title')?.innerText?.trim();

            const text = chapterDoc.body.innerText || chapterDoc.body.textContent || "";
            
            // Ignore very short chapters (usually cover pages, empty pages, etc) unless they are the only ones
            if (text.trim().length < 50 && orderedHrefs.length > 1) continue;

            if (!title) {
                title = `Capítulo ${index + 1}`;
            }

            chapters.push({
                id: `ch-${index}`,
                title: title,
                content: text,
                status: ChapterStatus.IDLE,
                audioBlob: null,
                progress: 0
            });
            index++;
        }
    }

    if (chapters.length === 0) throw new Error("Nenhum texto encontrado no EPUB.");
    return chapters;

  } catch (err) {
    console.error("EPUB Parsing Error", err);
    throw new Error("Falha ao ler o arquivo EPUB.");
  }
}