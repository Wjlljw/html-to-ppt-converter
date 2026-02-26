import express from 'express';
import * as cheerio from 'cheerio';

const app = express();
const PORT = 3001;

app.use(express.json());

// Helper function to parse table data into 2D array with header detection
const parseTableData = ($: cheerio.CheerioAPI, table: cheerio.Cheerio<any>): { data: string[][], hasHeader: boolean } => {
  const data: string[][] = [];
  const rows = table.find('tr');
  let hasHeader = false;

  rows.each((rowIndex, row) => {
    const rowData: string[] = [];
    const $row = $(row);
    let hasTh = false;

    $row.find('th, td').each((_, cell) => {
      const $cell = $(cell);
      let text = $cell.text().trim();

      // Clean up extra whitespace
      text = text.replace(/\s+/g, ' ').trim();

      if (text) {
        rowData.push(text);
      }
    });

    // Check if this row has th elements
    if ($row.find('th').length > 0) {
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

app.post('/api/fetch-html', async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: 'URL is required' });
    }

    // Fetch the HTML content
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch URL');
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $('title').text() || new URL(url).hostname;
    const sections: any[] = [];

    // Process content by sections (headings)
    const headings = $('h1, h2, h3');

    headings.each((_, heading) => {
      const $heading = $(heading);
      const headingText = $heading.text().trim() || '';
      const headingLevel = heading.tagName;

      // Collect all elements between this heading and the next heading
      const contentElements: any[] = [];
      let nextElement = $heading.next();

      while (nextElement.length > 0) {
        const tagName = nextElement[0].tagName;

        // Stop if we hit another heading
        if (['H1', 'H2', 'H3'].includes(tagName)) {
          break;
        }

        contentElements.push(nextElement[0]);
        nextElement = nextElement.next();
      }

      // Separate tables and other content
      const tables: any[] = [];
      const textContent: string[] = [];

      contentElements.forEach((element) => {
        if (element.tagName === 'TABLE') {
          // Direct table element
          tables.push(element);
        } else if (element.tagName === 'DIV') {
          // Check if DIV contains table
          const $element = $(element);
          const innerTables = $element.find('table');
          if (innerTables.length > 0) {
            // Extract tables from this DIV
            innerTables.each((_, table) => {
              tables.push(table);
            });
          } else {
            // Extract text content if no table
            const text = $element.text().trim();
            if (text && text.length > 0) {
              textContent.push(text);
            }
          }
        } else if (element.tagName === 'P') {
          // Paragraph element
          const $element = $(element);
          const text = $element.text().trim();
          if (text && text.length > 0) {
            textContent.push(text);
          }
        } else if (element.tagName === 'UL' || element.tagName === 'OL') {
          // Process list items
          const $element = $(element);
          const items = $element.find('li');
          items.each((_, item) => {
            const text = $(item).text().trim();
            if (text && text.length > 0) {
              textContent.push('• ' + text);
            }
          });
        }
      });

      // Create table sections first
      tables.forEach((table) => {
        const $table = $(table);
        const { data: tableData, hasHeader } = parseTableData($, $table);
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
      const paragraphs = $('p');
      paragraphs.each((_, p) => {
        const text = $(p).text().trim();
        if (text.length > 50) {
          sections.push({
            title: 'Content',
            content: text
          });
        }
      });
    }

    res.json({
      title,
      sections
    });

  } catch (error) {
    console.error('Error fetching HTML:', error);
    res.status(500).json({
      error: 'Failed to fetch or parse the URL'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
