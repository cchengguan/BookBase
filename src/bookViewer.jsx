import { useEffect, useRef } from 'react';

const EmbeddedViewer = ({ id }) => {
  const canvasRef = useRef(null);
  useEffect(() => {
    canvasRef.current.innerHTML = '';
    const viewer = new google.books.DefaultViewer(canvasRef.current);
    viewer.load(id);
  }, [id]);

  return (
    <div
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100vh',
        backgroundColor: '#eee',
        borderRadius: '8px',
        boxSizing: 'border-box',
      }}
    />
  );
};

export default EmbeddedViewer;