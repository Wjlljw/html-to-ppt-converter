export interface Slide {
  id: string;
  title: string;
  content: string;
  layout: 'title' | 'content' | 'two-column' | 'image-left' | 'image-right' | 'table';
  tableData?: string[][];
  tableOptions?: {
    hasHeader?: boolean;
    fontSize?: number;
  };
  backgroundColor?: string;
  textColor?: string;
}

export interface Presentation {
  title: string;
  slides: Slide[];
}
