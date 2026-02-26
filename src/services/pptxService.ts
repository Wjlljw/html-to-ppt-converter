import pptxgen from "pptxgenjs";
import { Slide } from "../types";

export const generatePPTX = async (title: string, slides: Slide[]) => {
  const pptx = new pptxgen();
  
  pptx.title = title;

  slides.forEach((slide) => {
    const pptSlide = pptx.addSlide();
    
    // Set background color if exists
    if (slide.backgroundColor) {
      pptSlide.background = { fill: slide.backgroundColor.replace('#', '') };
    }

    const textColor = slide.textColor ? slide.textColor.replace('#', '') : '000000';

    switch (slide.layout) {
      case 'title':
        pptSlide.addText(slide.title, {
          x: '10%', y: '35%', w: '80%', h: '20%',
          fontSize: 44, align: 'center', bold: true, color: textColor
        });
        pptSlide.addText(slide.content, {
          x: '10%', y: '55%', w: '80%', h: '10%',
          fontSize: 24, align: 'center', color: textColor
        });
        break;
      
      case 'table':
        pptSlide.addText(slide.title, {
          x: '5%', y: '3%', w: '90%', h: '8%',
          fontSize: 24, bold: true, color: textColor
        });

        if (slide.tableData && slide.tableData.length > 0) {
          const hasHeader = slide.tableOptions?.hasHeader ?? false;
          const tableData = slide.tableData;
          const fontSize = slide.tableOptions?.fontSize || 10;

          // Calculate optimal font size based on table size
          const rowCount = tableData.length;
          const colCount = tableData[0]?.length || 0;

          // Adjust font size for larger tables - use smaller font for very large tables
          const baseFontSize = fontSize || 10;
          const adjustedFontSize = rowCount > 15 || colCount > 8 ? Math.max(8, baseFontSize - 2) : 
                                rowCount > 10 || colCount > 6 ? Math.max(9, baseFontSize - 1) : 
                                baseFontSize;
          
          const rowHeight = rowCount > 15 ? 0.35 : rowCount > 10 ? 0.4 : 0.5;

          // Calculate column widths with more balanced distribution
          const colWidths = tableData[0].map(() => 1 / tableData[0].length);

          // Prepare table rows with enhanced styling
          const tableRows = tableData.map((row, rowIndex) => {
            const isHeader = hasHeader && rowIndex === 0;
            return row.map((cell) => {
              const cellText = cell || '';

              // Header row styling
              if (isHeader) {
                return {
                  text: cellText,
                  options: {
                    bold: true,
                    fontSize: adjustedFontSize + 1,
                    color: 'FFFFFF',
                    fill: { color: '4472C4' }, // Professional blue
                    align: 'center' as const,
                    valign: 'middle' as const,
                    border: {
                      pt: 1,
                      color: 'D0D0D0'
                    }
                  }
                };
              }

              // Data row styling
              return {
                text: cellText,
                options: {
                  fontSize: adjustedFontSize,
                  color: textColor,
                  fill: { color: rowIndex % 2 === 0 ? 'FFFFFF' : 'F8F9FA' }, // Zebra striping
                  align: 'left' as const,
                  valign: 'top' as const,
                  border: {
                    pt: 1,
                    color: 'D0D0D0'
                  }
                }
              };
            });
          });

          // Add table with professional styling - ensure table fits on one slide
          pptSlide.addTable(tableRows, {
            x: '5%',
            y: '12%',
            w: '90%',
            h: '75%',
            rowH: rowHeight,
            fontSize: adjustedFontSize,
            border: {
              pt: 1,
              color: 'A0A0A0'
            },
            colW: colWidths,
            margin: 0.15,
            // Disable autoPage to prevent table from splitting across slides
            autoPage: false
          });
        }
        break;
      
      case 'content':
      default:
        pptSlide.addText(slide.title, {
          x: '5%', y: '5%', w: '90%', h: '15%',
          fontSize: 32, bold: true, color: textColor
        });
        pptSlide.addText(slide.content, {
          x: '5%', y: '20%', w: '90%', h: '70%',
          fontSize: 18, align: 'left', valign: 'top', color: textColor,
          bullet: true
        });
        break;
    }
  });

  await pptx.writeFile({ fileName: `${title.replace(/\s+/g, '_')}.pptx` });
};
