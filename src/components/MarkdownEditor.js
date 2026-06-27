'use client';

import { useState, useRef, useEffect } from 'react';
import { marked } from 'marked';
import DOMPurify from 'isomorphic-dompurify';
import ImageManager from './ImageManager';
import './MarkdownEditor.css';

export default function MarkdownEditor({ value = '', onChange, articleId }) {
  const [viewMode, setViewMode] = useState('split'); // 'edit' | 'preview' | 'split'
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');

  const textareaRef = useRef(null);

  // Generate preview HTML from raw markdown
  useEffect(() => {
    if (!value) {
      setPreviewHtml('');
      return;
    }
    try {
      const rawHtml = marked.parse(value);
      const cleanHtml = DOMPurify.sanitize(rawHtml);
      setPreviewHtml(cleanHtml);
    } catch (err) {
      console.error('Error parsing markdown preview:', err);
    }
  }, [value]);

  // Insert markdown symbol helper
  const insertMarkdown = (type, customUrl = null, customAlt = null) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);

    let prefix = '';
    let suffix = '';
    let defaultPlaceholder = '';

    switch (type) {
      case 'bold':
        prefix = '**';
        suffix = '**';
        defaultPlaceholder = 'bold text';
        break;
      case 'italic':
        prefix = '*';
        suffix = '*';
        defaultPlaceholder = 'italic text';
        break;
      case 'heading':
        prefix = '\n## ';
        suffix = '\n';
        defaultPlaceholder = 'Heading';
        break;
      case 'list':
        prefix = '\n- ';
        suffix = '';
        defaultPlaceholder = 'list item';
        break;
      case 'blockquote':
        prefix = '\n> ';
        suffix = '\n';
        defaultPlaceholder = 'quote';
        break;
      case 'code':
        prefix = '\n```javascript\n';
        suffix = '\n```\n';
        defaultPlaceholder = '// code goes here';
        break;
      case 'link':
        prefix = '[';
        suffix = '](https://example.com)';
        defaultPlaceholder = 'link text';
        break;
      case 'image':
        prefix = '![';
        suffix = `](${customUrl || 'https://example.com/image.png'})`;
        defaultPlaceholder = customAlt || 'image alt';
        break;
      default:
        break;
    }

    const replacement = prefix + (selectedText || defaultPlaceholder) + suffix;
    const newValue = text.substring(0, start) + replacement + text.substring(end);
    
    onChange(newValue);

    // Re-focus and set selection
    setTimeout(() => {
      textarea.focus();
      const selectionStart = start + prefix.length;
      const selectionEnd = selectionStart + (selectedText || defaultPlaceholder).length;
      textarea.setSelectionRange(selectionStart, selectionEnd);
    }, 0);
  };

  // Keyboard shortcuts
  const handleKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        insertMarkdown('bold');
      } else if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        insertMarkdown('italic');
      } else if (e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        insertMarkdown('link');
      }
    }
  };

  // Image select from ImageManager modal
  const handleImageSelect = ({ url, alt }) => {
    insertMarkdown('image', url, alt);
  };

  return (
    <div className="mde-container">
      {/* Toolbar */}
      <div className="mde-toolbar">
        <div className="mde-toolbar-group">
          <button type="button" onClick={() => insertMarkdown('bold')} title="Bold (Ctrl+B)">
            <strong>B</strong>
          </button>
          <button type="button" onClick={() => insertMarkdown('italic')} title="Italic (Ctrl+I)">
            <em>I</em>
          </button>
          <button type="button" onClick={() => insertMarkdown('heading')} title="Heading">
            H2
          </button>
        </div>

        <div className="mde-toolbar-group">
          <button type="button" onClick={() => insertMarkdown('list')} title="Bullet List">
            • List
          </button>
          <button type="button" onClick={() => insertMarkdown('blockquote')} title="Blockquote">
            “ Quote
          </button>
          <button type="button" onClick={() => insertMarkdown('code')} title="Code Block">
            &lt;/&gt;
          </button>
        </div>

        <div className="mde-toolbar-group">
          <button type="button" onClick={() => insertMarkdown('link')} title="Insert Link (Ctrl+K)">
            🔗 Link
          </button>
          <button type="button" onClick={() => setIsImageModalOpen(true)} title="Insert Image">
            🖼️ Image
          </button>
        </div>

        <div className="mde-view-toggles">
          <button 
            type="button" 
            className={viewMode === 'edit' ? 'active' : ''} 
            onClick={() => setViewMode('edit')}
          >
            Edit
          </button>
          <button 
            type="button" 
            className={viewMode === 'preview' ? 'active' : ''} 
            onClick={() => setViewMode('preview')}
          >
            Preview
          </button>
          <button 
            type="button" 
            className={`mde-desktop-only ${viewMode === 'split' ? 'active' : ''}`} 
            onClick={() => setViewMode('split')}
          >
            Split View
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className={`mde-workspace ${viewMode}`}>
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div className="mde-editor-pane">
            <textarea
              ref={textareaRef}
              className="mde-textarea"
              placeholder="Start writing your thoughts in Markdown..."
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        )}

        {(viewMode === 'preview' || viewMode === 'split') && (
          <div className="mde-preview-pane">
            {previewHtml ? (
              <div 
                className="article-content-body mde-preview-body"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            ) : (
              <div className="mde-preview-placeholder">
                <p>Live preview will appear here...</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inline Image Manager Modal */}
      <ImageManager
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        onSelect={handleImageSelect}
        articleId={articleId}
        title="Insert Inline Image"
      />
    </div>
  );
}
