import React, { useState } from 'react';
import { Upload, Link as LinkIcon, Loader2, FileText } from 'lucide-react';
import { motion } from 'motion/react';

interface LandingProps {
  onDataLoaded: (title: string, sections: any[]) => void;
}

export const Landing: React.FC<LandingProps> = ({ onDataLoaded }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/fetch-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      if (!response.ok) throw new Error('Failed to fetch URL');
      
      const data = await response.json();
      onDataLoaded(data.title, data.sections);
    } catch (err) {
      setError('Could not fetch or parse the URL. Please check the link and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const html = event.target?.result as string;
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      const title = doc.title || "Uploaded HTML";
      const sections: any[] = [];

      // Helper function to parse table data into 2D array with header detection
      const parseTableData = (table: Element): { data: string[][], hasHeader: boolean } => {
        const data: string[][] = [];
        const rows = table.querySelectorAll('tr');
        let hasHeader = false;

        rows.forEach((row, rowIndex) => {
          const rowData: string[] = [];
          const cells = row.querySelectorAll('th, td');
          let hasTh = false;

          cells.forEach((cell) => {
            // Extract text content with HTML cleanup
            let text = cell.textContent?.trim() || '';

            // Keep text clean but preserve content
            // Remove extra whitespace
            text = text.replace(/\s+/g, ' ').trim();

            if (text) {
              rowData.push(text);
            }
          });

          // Check if this row has th elements
          if (row.querySelector('th')) {
            hasTh = true;
            if (rowIndex === 0) {
              hasHeader = true;
            }
          }

          if (rowData.length > 0) {
            data.push(rowData);
          }
        });

        return { data, hasHeader };
      };

      // Process content by sections (headings)
      const headings = Array.from(doc.querySelectorAll('h1, h2, h3'));

      headings.forEach((heading) => {
        const headingText = heading.textContent?.trim() || '';
        const headingLevel = heading.tagName;

        // Collect all elements between this heading and the next heading
        const contentElements: Element[] = [];
        let nextElement = heading.nextElementSibling;

        while (nextElement) {
          // Stop if we hit another heading
          if (['H1', 'H2', 'H3'].includes(nextElement.tagName)) {
            break;
          }
          contentElements.push(nextElement);
          nextElement = nextElement.nextElementSibling;
        }

        // Separate tables and other content
        const tables: Element[] = [];
        const textContent: string[] = [];

        contentElements.forEach((element) => {
          if (element.tagName === 'TABLE') {
            // Direct table element
            tables.push(element);
          } else if (element.tagName === 'DIV') {
            // Check if DIV contains table
            const innerTables = element.querySelectorAll('table');
            if (innerTables.length > 0) {
              // Extract tables from this DIV
              innerTables.forEach(table => tables.push(table));
            } else {
              // Extract text content if no table
              const text = element.textContent?.trim();
              if (text && text.length > 0) {
                textContent.push(text);
              }
            }
          } else if (element.tagName === 'P') {
            // Paragraph element
            const text = element.textContent?.trim();
            if (text && text.length > 0) {
              textContent.push(text);
            }
          } else if (element.tagName === 'UL' || element.tagName === 'OL') {
            // Process list items
            const items = element.querySelectorAll('li');
            items.forEach((item) => {
              const text = item.textContent?.trim();
              if (text && text.length > 0) {
                textContent.push('• ' + text);
              }
            });
          }
        });

        // Create table sections first
        tables.forEach((table) => {
          const { data: tableData, hasHeader } = parseTableData(table);
          if (tableData.length > 0) {
            sections.push({
              title: headingText,
              content: '',
              type: 'table',
              tableData: tableData,
              tableOptions: {
                hasHeader: hasHeader
              }
            });
          }
        });

        // Create content section if there's text content
        if (textContent.length > 0) {
          sections.push({
            title: headingText,
            content: textContent.join('\n'),
            type: 'content'
          });
        }
      });

      // If no sections were generated, fallback to paragraphs
      if (sections.length === 0) {
        const ps = doc.querySelectorAll('p');
        ps.forEach(p => {
          if (p.textContent && p.textContent.length > 50) {
            sections.push({ title: 'Content', content: p.textContent.trim() });
          }
        });
      }

      onDataLoaded(title, sections);
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex flex-col items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full space-y-12 text-center"
      >
        <div className="space-y-4">
          <h1 className="text-6xl font-serif italic tracking-tight text-[#141414]">
            HTML to PPT
          </h1>
          <p className="text-lg text-[#141414]/60 font-sans">
            Convert any webpage or HTML file into a professional presentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* URL Input */}
          <div className="bg-white p-8 border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(20,20,20,1)] transition-all">
            <div className="h-12 w-12 bg-[#141414] text-white flex items-center justify-center mb-6">
              <LinkIcon size={24} />
            </div>
            <h3 className="text-xl font-bold mb-4 uppercase tracking-wider">From URL</h3>
            <form onSubmit={handleUrlSubmit} className="space-y-4">
              <input
                type="url"
                placeholder="https://example.com"
                className="w-full p-3 border border-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]/20"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#141414] text-white p-3 font-bold uppercase tracking-widest hover:bg-[#333] transition-colors flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'Analyze URL'}
              </button>
            </form>
          </div>

          {/* File Upload */}
          <div className="bg-white p-8 border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(20,20,20,1)] transition-all">
            <div className="h-12 w-12 bg-[#141414] text-white flex items-center justify-center mb-6">
              <Upload size={24} />
            </div>
            <h3 className="text-xl font-bold mb-4 uppercase tracking-wider">From File</h3>
            <div className="relative">
              <input
                type="file"
                accept=".html,.htm"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="w-full p-3 border-2 border-dashed border-[#141414]/30 text-center py-8 hover:bg-[#141414]/5 transition-colors">
                <FileText className="mx-auto mb-2 opacity-40" size={32} />
                <span className="text-sm font-medium opacity-60">Click or drag HTML file</span>
              </div>
            </div>
          </div>
        </div>

        {error && (
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-red-600 font-medium"
          >
            {error}
          </motion.p>
        )}
      </motion.div>
    </div>
  );
};
