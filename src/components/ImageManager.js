'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { resizeAndConvertToWebP } from '@/lib/imageUtils';
import './ImageManager.css';

export default function ImageManager({ isOpen, onClose, onSelect, articleId, title = "Manage Image" }) {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'url'
  const [imageUrl, setImageUrl] = useState('');
  const [altText, setAltText] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [keepOriginal, setKeepOriginal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      // Reset state on close with value checks to satisfy hook rules
      setActiveTab(t => t !== 'upload' ? 'upload' : t);
      setImageUrl(u => u !== '' ? '' : u);
      setAltText(a => a !== '' ? '' : a);
      setFile(f => f !== null ? null : f);
      setPreviewUrl(p => p !== '' ? '' : p);
      setKeepOriginal(k => k !== false ? false : k);
      setIsProcessing(p => p !== false ? false : p);
      setError(e => e !== null ? null : e);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Handle drag events
  const handleDragEnter = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    setError(null);

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles && droppedFiles.length > 0) {
      const selectedFile = droppedFiles[0];
      if (selectedFile.type.startsWith('image/')) {
        setFile(selectedFile);
        setPreviewUrl(URL.createObjectURL(selectedFile));
      } else {
        setError('Please drop a valid image file.');
      }
    }
  };

  const handleFileSelect = (e) => {
    setError(null);
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      const selectedFile = selectedFiles[0];
      if (selectedFile.type.startsWith('image/')) {
        setFile(selectedFile);
        setPreviewUrl(URL.createObjectURL(selectedFile));
      } else {
        setError('Please select a valid image file.');
      }
    }
  };

  // Validate Pasted image URL
  const handleUrlChange = (val) => {
    setImageUrl(val);
    setError(null);
    if (!val) {
      setPreviewUrl('');
      return;
    }

    // Try to load image to validate it resolves
    const img = new Image();
    img.onload = () => {
      setPreviewUrl(val);
    };
    img.onerror = () => {
      setPreviewUrl('');
      setError('The URL does not resolve to a valid image.');
    };
    img.src = val;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (activeTab === 'url') {
      if (!imageUrl || error) {
        setError('Please provide a valid image URL first.');
        return;
      }
      onSelect({ url: imageUrl, alt: altText || 'Image link' });
      onClose();
      return;
    }

    if (activeTab === 'upload') {
      if (!file) {
        setError('Please select or drop an image file to upload.');
        return;
      }

      setIsProcessing(true);
      try {
        const timestamp = Date.now();
        const folderId = articleId || 'draft-article';
        
        // 1. Convert to optimized WebP in browser
        const optimizedFile = await resizeAndConvertToWebP(file, 1600);
        const webpPath = `articles/${folderId}/img-${timestamp}.webp`;
        
        // 2. Upload WebP image
        const { error: webpUploadErr } = await supabase.storage
          .from('portfolio')
          .upload(webpPath, optimizedFile, {
            contentType: 'image/webp',
            upsert: true
          });

        if (webpUploadErr) throw new Error(`WebP upload failed: ${webpUploadErr.message}`);

        // Get public URL of WebP image
        const { data: { publicUrl: webpUrl } } = supabase.storage
          .from('portfolio')
          .getPublicUrl(webpPath);

        // 3. Upload original file if requested
        let originalUrl = null;
        if (keepOriginal) {
          const fileExt = file.name.split('.').pop();
          const origPath = `articles/${folderId}/img-${timestamp}-original.${fileExt}`;
          
          const { error: origUploadErr } = await supabase.storage
            .from('portfolio')
            .upload(origPath, file, {
              upsert: true
            });
            
          if (origUploadErr) {
            console.warn('Original image upload failed, but optimized WebP uploaded successfully:', origUploadErr.message);
          } else {
            const { data: { publicUrl } } = supabase.storage
              .from('portfolio')
              .getPublicUrl(origPath);
            originalUrl = publicUrl;
          }
        }

        // Return URL (defaulting to the optimized WebP)
        onSelect({ 
          url: webpUrl, 
          alt: altText || file.name.split('.')[0] || 'Uploaded image',
          originalUrl
        });
        
        onClose();
      } catch (err) {
        console.error(err);
        setError(`Upload process failed: ${err.message}`);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="im-modal-backdrop" onClick={onClose}>
      <div className="im-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="im-modal-header">
          <h2>{title}</h2>
          <button className="im-close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="im-tabs">
          <button 
            type="button" 
            className={`im-tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => { setActiveTab('upload'); setError(null); }}
          >
            Upload File
          </button>
          <button 
            type="button" 
            className={`im-tab-btn ${activeTab === 'url' ? 'active' : ''}`}
            onClick={() => { setActiveTab('url'); setError(null); }}
          >
            Image Link URL
          </button>
        </div>

        <form onSubmit={handleSubmit} className="im-form">
          {error && <div className="im-error-banner">{error}</div>}

          {activeTab === 'upload' && (
            <div className="im-upload-section">
              <div 
                className={`im-dropzone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
                
                {previewUrl ? (
                  <div className="im-dropzone-preview">
                    <img src={previewUrl} alt="Upload preview" />
                    <span className="im-change-label">Change Image</span>
                  </div>
                ) : (
                  <div className="im-dropzone-placeholder">
                    <span className="im-upload-icon">📁</span>
                    <p>Drag & drop your image here, or <strong>browse files</strong></p>
                    <span className="im-upload-sub">Supports PNG, JPEG, SVG, WebP. Auto-resizes to 1600px width and converts to WebP.</span>
                  </div>
                )}
              </div>

              {file && (
                <div className="im-file-meta-row">
                  <span className="im-file-name">{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                  <label className="im-checkbox-label">
                    <input 
                      type="checkbox" 
                      checked={keepOriginal}
                      onChange={(e) => setKeepOriginal(e.target.checked)}
                    />
                    <span>Upload original image as backup</span>
                  </label>
                </div>
              )}
            </div>
          )}

          {activeTab === 'url' && (
            <div className="im-url-section">
              <label className="im-input-label">Image Link URL</label>
              <input 
                type="url" 
                className="im-text-input"
                placeholder="https://example.com/moodboard-sticker.png" 
                value={imageUrl} 
                onChange={(e) => handleUrlChange(e.target.value)}
              />

              {previewUrl && (
                <div className="im-url-preview-card">
                  <span className="im-preview-label">Live Preview Thumbnail</span>
                  <div className="im-url-thumbnail">
                    <img src={previewUrl} alt="Validated URL preview" />
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="im-alt-section">
            <label className="im-input-label">Accessibility Alt Text</label>
            <input 
              type="text" 
              className="im-text-input"
              placeholder="e.g. Vintage butterfly sticker, moodboard texture" 
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
            />
          </div>

          <div className="im-actions">
            <button type="button" className="im-cancel-btn" onClick={onClose} disabled={isProcessing}>
              Cancel
            </button>
            <button type="submit" className="im-submit-btn" disabled={isProcessing || (activeTab === 'upload' && !file) || (activeTab === 'url' && (!imageUrl || !!error))}>
              {isProcessing ? 'Processing & Uploading...' : activeTab === 'upload' ? 'Upload & Insert' : 'Use URL'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
