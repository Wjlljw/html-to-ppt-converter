import { useState } from 'react';
import { Landing } from './components/Landing';
import { Editor } from './components/Editor';
import { Presentation, Slide } from './types';
import { DEFAULT_SLIDES } from './constants';

export default function App() {
  const [presentation, setPresentation] = useState<Presentation | null>(null);

  const handleDataLoaded = (title: string, sections: any[]) => {
    const slides: Slide[] = sections.map((section, index) => ({
      id: Math.random().toString(36).substr(2, 9),
      title: section.title || `Slide ${index + 1}`,
      content: section.content || '',
      layout: section.type === 'table' ? 'table' : (index === 0 ? 'title' : 'content'),
      tableData: section.tableData,
      tableOptions: section.tableOptions,
    }));

    // If no slides were generated, use default
    if (slides.length === 0) {
      setPresentation({
        title,
        slides: DEFAULT_SLIDES
      });
    } else {
      setPresentation({
        title,
        slides
      });
    }
  };

  if (!presentation) {
    return <Landing onDataLoaded={handleDataLoaded} />;
  }

  return (
    <Editor 
      initialPresentation={presentation} 
      onBack={() => setPresentation(null)} 
    />
  );
}
