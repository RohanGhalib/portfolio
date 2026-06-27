'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { marked } from 'marked';
import DOMPurify from 'isomorphic-dompurify';
import ArticleSpotifyPlayer from '@/components/ArticleSpotifyPlayer';
import { resizeAndConvertToWebP } from '@/lib/imageUtils';
import '@/app/articles/[id]/page.css';
import './page.css';

// ─── Default article shape ────────────────────────────────────────────────────
const EMPTY_ARTICLE = {
  title: '',
  description: '',
  content: '',
  content_markdown: '',
  featured_image_url: '',
  stickers_json: [],
  font_settings: { type: null },
  background_settings: { type: null },
  spotify_track_id: '',
  audio_url: '',
  type: 'essay',
  rtl: false,
};

// ─── Main component ───────────────────────────────────────────────────────────
export default function Admin() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Auth
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError]   = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('projects');

  // Projects
  const [projects, setProjects]           = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [newProject, setNewProject]       = useState({ title: '', description: '', url: '', tags: '' });
  const [coverFile, setCoverFile]         = useState(null);
  const [editCoverFile, setEditCoverFile] = useState(null);

  // Articles
  const [articles, setArticles]               = useState([]);
  const [editingArticle, setEditingArticle]   = useState(null);
  const [newArticle, setNewArticle]           = useState({ ...EMPTY_ARTICLE });
  const [isWritingNewArticle, setIsWritingNewArticle] = useState(false);
  const [newArticleTempId, setNewArticleTempId] = useState(
    () => 'draft-' + Math.random().toString(36).substring(2, 9)
  );
  const [uploadingState, setUploadingState] = useState({ active: false, progress: 0, label: '' });

  const isEditorOpen = !!editingArticle || isWritingNewArticle;

  // Textarea Refs for Autogrow
  const titleTextareaRef = useRef(null);
  const descTextareaRef = useRef(null);

  // ── Body class to hide site navbar while editing ───────────────────────────
  useEffect(() => {
    if (isEditorOpen) document.body.classList.add('admin-editing');
    else              document.body.classList.remove('admin-editing');
    return () => document.body.classList.remove('admin-editing');
  }, [isEditorOpen]);

  // ── URL-based routing (persist editor state across refreshes) ──────────────
  useEffect(() => {
    if (typeof window === 'undefined' || !session) return;
    const params  = new URLSearchParams(window.location.search);
    const editId  = params.get('edit');
    const isNew   = params.get('new');
    if (isNew) {
      setIsWritingNewArticle(true);
    } else if (editId && articles.length > 0) {
      const found = articles.find(a => a.id === editId);
      if (found && !editingArticle) startEditArticle(found);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, articles]);

  // ── Textarea Autogrow Effect ───────────────────────────────────────────────
  useEffect(() => {
    if (isEditorOpen) {
      const titleEl = titleTextareaRef.current;
      if (titleEl) {
        titleEl.style.height = 'auto';
        titleEl.style.height = `${titleEl.scrollHeight}px`;
      }
      
      const descEl = descTextareaRef.current;
      if (descEl) {
        descEl.style.height = 'auto';
        descEl.style.height = `${descEl.scrollHeight}px`;
      }
    }
  }, [editingArticle?.title, editingArticle?.description, newArticle.title, newArticle.description, isEditorOpen]);

  // ── Auth ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchProjects();
      fetchArticles();
    }
  }, [session]);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('id, title, description, url, tags, bgClass:bg_class, accentColor:accent_color, cover_url')
      .order('created_at', { ascending: true });
    if (!error) setProjects(data || []);
  };

  const fetchArticles = async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false });
    if (!error) setArticles(data || []);
  };

  // ── Auth actions ───────────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // ── Upload helpers ─────────────────────────────────────────────────────────
  const uploadCoverImage = async (file, projectId, onProgress) => {
    const fileExt = file.name.split('.').pop();
    const filePath = `projects/${projectId}-${Date.now()}-cover.${fileExt}`;
    const { error } = await supabase.storage.from('portfolio').upload(filePath, file, { upsert: true, onUploadProgress: onProgress });
    if (error) throw new Error(`Cover image upload failed: ${error.message}`);
    const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(filePath);
    return publicUrl;
  };

  const handleArticleCoverUpload = async (file) => {
    if (!file) return;
    const timestamp = Date.now();
    const folderId = editingArticle ? editingArticle.id : newArticleTempId;
    setUploadingState({ active: true, progress: 30, label: 'Uploading cover image...' });
    try {
      const optimized = await resizeAndConvertToWebP(file, 1600);
      const webpPath = `articles/${folderId}/img-${timestamp}.webp`;
      const { error } = await supabase.storage
        .from('portfolio')
        .upload(webpPath, optimized, { contentType: 'image/webp', upsert: true });
      if (error) throw error;
      const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(webpPath);
      if (editingArticle) setEditingArticle(prev => ({ ...prev, featured_image_url: publicUrl }));
      else                setNewArticle(prev => ({ ...prev, featured_image_url: publicUrl }));
    } catch (err) {
      alert(`Cover image upload failed: ${err.message}`);
    } finally {
      setUploadingState({ active: false, progress: 0, label: '' });
    }
  };

  const uploadAudioFile = async (file, articleId, onProgress) => {
    const fileExt = file.name.split('.').pop();
    const filePath = `audio/${articleId}-${Date.now()}-audio.${fileExt}`;
    const { error } = await supabase.storage
      .from('portfolio')
      .upload(filePath, file, { contentType: 'audio/mpeg', upsert: false, onUploadProgress: onProgress });
    if (error) throw new Error(`Audio upload failed: ${error.message}`);
    const { data: { publicUrl } } = supabase.storage.from('portfolio').getPublicUrl(filePath);
    return publicUrl;
  };

  const handleArticleAudioUpload = async (file) => {
    if (!file) return;
    const articleId = editingArticle ? editingArticle.id : newArticleTempId;
    setUploadingState({ active: true, progress: 0, label: 'Uploading audio...' });
    try {
      const publicUrl = await uploadAudioFile(file, articleId, (ev) => {
        setUploadingState(prev => ({ ...prev, progress: Math.round((ev.loaded / ev.total) * 100) }));
      });
      if (editingArticle) setEditingArticle(prev => ({ ...prev, audio_url: publicUrl }));
      else                setNewArticle(prev => ({ ...prev, audio_url: publicUrl }));
    } catch (err) {
      alert(`Audio upload failed: ${err.message}`);
    } finally {
      setUploadingState({ active: false, progress: 0, label: '' });
    }
  };

  // ── Projects CRUD ──────────────────────────────────────────────────────────
  const handleAddProject = async (e) => {
    e.preventDefault();
    const tagsArray = newProject.tags.split(',').map(t => t.trim()).filter(Boolean);
    const projectId = newProject.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      let coverUrl = null;
      if (coverFile) {
        setUploadingState({ active: true, progress: 0, label: 'Uploading project cover image...' });
        coverUrl = await uploadCoverImage(coverFile, projectId, (ev) => {
          setUploadingState(prev => ({ ...prev, progress: Math.round((ev.loaded / ev.total) * 100) }));
        });
      }
      const { error } = await supabase.from('projects').insert({
        id: projectId, title: newProject.title, description: newProject.description,
        url: newProject.url || '#', tags: tagsArray,
        bg_class: ['cherry-bg', 'noir-bg', 'cotton-bg'][Math.floor(Math.random() * 3)],
        accent_color: '#810100', cover_url: coverUrl
      });
      if (error) throw error;
      setNewProject({ title: '', description: '', url: '', tags: '' });
      setCoverFile(null);
      const fi = document.getElementById('project-cover-input');
      if (fi) fi.value = '';
      fetchProjects();
    } catch (err) { alert(err.message); }
    finally { setUploadingState({ active: false, progress: 0, label: '' }); }
  };

  const handleDeleteProject = async (id) => {
    if (!confirm('Delete this project?')) return;
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) alert(`Error deleting project: ${error.message}`);
    else fetchProjects();
  };

  const startEditProject = (project) => {
    setEditingProject({ ...project, tags: project.tags.join(', ') });
    setEditCoverFile(null);
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      let coverUrl = editingProject.cover_url;
      if (editCoverFile) {
        setUploadingState({ active: true, progress: 0, label: 'Uploading new project cover image...' });
        coverUrl = await uploadCoverImage(editCoverFile, editingProject.id, (ev) => {
          setUploadingState(prev => ({ ...prev, progress: Math.round((ev.loaded / ev.total) * 100) }));
        });
      }
      const { error } = await supabase.from('projects').update({
        title: editingProject.title, description: editingProject.description,
        url: editingProject.url, tags: editingProject.tags.split(',').map(t => t.trim()).filter(Boolean),
        cover_url: coverUrl
      }).eq('id', editingProject.id);
      if (error) throw error;
      setEditingProject(null);
      setEditCoverFile(null);
      fetchProjects();
    } catch (err) { alert(err.message); }
    finally { setUploadingState({ active: false, progress: 0, label: '' }); }
  };

  // ── Articles CRUD ──────────────────────────────────────────────────────────
  const handleAddArticle = async (e) => {
    if (e) e.preventDefault();
    if (!newArticle.title) { alert('Article title is required to publish.'); return; }
    const articleId = newArticle.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      const { error } = await supabase.from('articles').insert({
        id: articleId, title: newArticle.title, description: newArticle.description,
        content: newArticle.content_markdown ? marked.parse(newArticle.content_markdown) : '',
        content_markdown: newArticle.content_markdown || '',
        featured_image_url: newArticle.featured_image_url || null,
        stickers_json: [],
        font_settings: { type: null },
        background_settings: { type: null },
        spotify_track_id: newArticle.spotify_track_id || null, audio_url: newArticle.audio_url || null,
        published_at: new Date().toISOString(), type: newArticle.type || 'essay', rtl: newArticle.rtl || false
      });
      if (error) throw error;
      setNewArticle({ ...EMPTY_ARTICLE });
      setNewArticleTempId('draft-' + Math.random().toString(36).substring(2, 9));
      setIsWritingNewArticle(false);
      if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin');
      fetchArticles();
    } catch (err) { alert(`Error publishing article: ${err.message}`); }
  };

  const handleDeleteArticle = async (id) => {
    if (!confirm('Delete this article?')) return;
    const { error } = await supabase.from('articles').delete().eq('id', id);
    if (error) alert(`Error deleting article: ${error.message}`);
    else fetchArticles();
  };

  const startEditArticle = (article) => {
    setEditingArticle({
      ...article,
      type: article.type || 'essay',
      rtl: article.rtl || false,
      audio_url: article.audio_url || '',
      content_markdown: article.content_markdown || article.content || '',
      featured_image_url: article.featured_image_url || '',
      stickers_json: [],
      font_settings: article.font_settings || { type: null },
      background_settings: article.background_settings || { type: null },
    });
    if (typeof window !== 'undefined') window.history.pushState({}, '', `?edit=${article.id}`);
  };

  const handleUpdateArticle = async (e) => {
    if (e) e.preventDefault();
    if (!editingArticle.title) { alert('Article title cannot be empty.'); return; }
    try {
      const { error } = await supabase.from('articles').update({
        title: editingArticle.title, description: editingArticle.description,
        content: editingArticle.content_markdown ? marked.parse(editingArticle.content_markdown) : '',
        content_markdown: editingArticle.content_markdown || '',
        featured_image_url: editingArticle.featured_image_url || null,
        stickers_json: [],
        font_settings: editingArticle.font_settings || { type: null },
        background_settings: editingArticle.background_settings || { type: null },
        spotify_track_id: editingArticle.spotify_track_id || null, audio_url: editingArticle.audio_url || null,
        type: editingArticle.type || 'essay', rtl: editingArticle.rtl || false
      }).eq('id', editingArticle.id);
      if (error) throw error;
      setEditingArticle(null);
      if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin');
      fetchArticles();
    } catch (err) { alert(`Error updating article: ${err.message}`); }
  };

  const handleCancelEditor = () => {
    if (!confirm('Exit editor? Unsaved changes will be lost.')) return;
    setEditingArticle(null);
    setIsWritingNewArticle(false);
    setNewArticle({ ...EMPTY_ARTICLE });
    setNewArticleTempId('draft-' + Math.random().toString(36).substring(2, 9));
    if (typeof window !== 'undefined') window.history.pushState({}, '', '/admin');
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Loading screen
  if (loading) {
    return (
      <div className="admin-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '1.2rem', opacity: 0.6 }}>Loading panel...</p>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Login screen
  if (!session) {
    return (
      <div className="admin-container">
        <header className="page-header" style={{ textAlign: 'center' }}>
          <div className="header-content">
            <h1 className="page-title">
              admin <br/>
              <span className="italic-accent">gateway</span>
            </h1>
            <p className="page-intro" style={{ margin: '1rem auto' }}>Authenticate to access portfolio controls.</p>
          </div>
        </header>

        <div style={{ maxWidth: '400px', margin: '4rem auto', padding: '2rem', backgroundColor: 'var(--cotton)', border: '1px solid rgba(27,23,23,0.1)', borderRadius: '8px' }}>
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ fontSize: '0.85rem', opacity: 0.6, margin: 0, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 'bold' }}>
              Credentials Required
            </p>
            <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            {authError && <p style={{ color: 'var(--cherry-red)', fontSize: '0.9rem', margin: 0 }}>{authError}</p>}
            <button type="submit" className="save-btn" disabled={authLoading}>
              {authLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // A. Split Markdown Editor View
  if (isEditorOpen) {
    const activeArticleData = editingArticle || newArticle;

    let previewTitleHtml = '';
    if (activeArticleData.title) {
      previewTitleHtml = DOMPurify.sanitize(marked.parseInline(activeArticleData.title));
    }
    let previewDescriptionHtml = '';
    if (activeArticleData.description) {
      previewDescriptionHtml = DOMPurify.sanitize(marked.parse(activeArticleData.description));
    }
    let previewContentHtml = '';
    if (activeArticleData.content_markdown) {
      previewContentHtml = DOMPurify.sanitize(marked.parse(activeArticleData.content_markdown));
    }

    return (
      <div className="admin-markdown-editor-view">
        <header className="markdown-editor-header">
          <div className="header-left">
            <h2>{editingArticle ? 'Edit Article' : 'Write New Article'}</h2>
          </div>
          <div className="header-actions">
            <button 
              type="button" 
              className="save-btn" 
              onClick={editingArticle ? handleUpdateArticle : handleAddArticle}
            >
              {editingArticle ? 'Save Changes' : 'Publish Article'}
            </button>
            <button 
              type="button" 
              className="cancel-btn" 
              onClick={handleCancelEditor}
            >
              Cancel
            </button>
          </div>
        </header>

        <div className="markdown-editor-body">
          {/* Left panel: Markdown editor */}
          <div className="markdown-editor-inputs">
            <div className="input-group">
              <label>Title (Markdown supported)</label>
              <textarea
                ref={titleTextareaRef}
                className="editor-textarea-title"
                rows={1}
                placeholder="Article Title..."
                value={activeArticleData.title || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (editingArticle) setEditingArticle(prev => ({ ...prev, title: val }));
                  else                setNewArticle(prev => ({ ...prev, title: val }));
                }}
              />
            </div>

            <div className="input-group">
              <label>Description / Teaser (Markdown supported)</label>
              <textarea
                ref={descTextareaRef}
                className="editor-textarea-description"
                rows={2}
                placeholder="Teaser description that introduces the article..."
                value={activeArticleData.description || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (editingArticle) setEditingArticle(prev => ({ ...prev, description: val }));
                  else                setNewArticle(prev => ({ ...prev, description: val }));
                }}
              />
            </div>

            <div className="input-group content-input-group">
              <label>Body Content (Markdown supported)</label>
              <textarea
                className="editor-textarea-content"
                placeholder="Write your article body content in Markdown here..."
                value={activeArticleData.content_markdown || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (editingArticle) setEditingArticle(prev => ({ ...prev, content_markdown: val }));
                  else                setNewArticle(prev => ({ ...prev, content_markdown: val }));
                }}
              />
            </div>

            {/* Accordion Settings */}
            <details className="editor-settings-accordion">
              <summary>Metadata & Advanced Settings</summary>
              <div className="accordion-content">
                <div className="settings-row">
                  <div className="settings-field">
                    <label>Article Type</label>
                    <select
                      value={activeArticleData.type || 'essay'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (editingArticle) setEditingArticle(prev => ({ ...prev, type: val }));
                        else                setNewArticle(prev => ({ ...prev, type: val }));
                      }}
                    >
                      <option value="essay">Essay</option>
                      <option value="poem">Poem</option>
                      <option value="article">Article</option>
                      <option value="custom">Custom</option>
                    </select>
                  </div>
                  <div className="settings-field checkbox-field">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={activeArticleData.rtl || false}
                        onChange={(e) => {
                          const val = e.target.checked;
                          if (editingArticle) setEditingArticle(prev => ({ ...prev, rtl: val }));
                          else                setNewArticle(prev => ({ ...prev, rtl: val }));
                        }}
                      />
                      Right-to-Left (RTL) Layout
                    </label>
                  </div>
                </div>

                <div className="settings-field">
                  <label>Featured Cover Image URL</label>
                  <input
                    type="text"
                    placeholder="https://example.com/cover.jpg"
                    value={activeArticleData.featured_image_url || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (editingArticle) setEditingArticle(prev => ({ ...prev, featured_image_url: val }));
                      else                setNewArticle(prev => ({ ...prev, featured_image_url: val }));
                    }}
                  />
                  <div className="upload-btn-wrapper">
                    <button type="button" className="upload-action-btn">Upload Cover Image</button>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleArticleCoverUpload(e.target.files[0]);
                      }}
                    />
                  </div>
                </div>

                <div className="settings-field">
                  <label>Spotify Track ID (Theme Song)</label>
                  <input
                    type="text"
                    placeholder="e.g. 4pt5szIljxPTOfwfcyttkq"
                    value={activeArticleData.spotify_track_id || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (editingArticle) setEditingArticle(prev => ({ ...prev, spotify_track_id: val }));
                      else                setNewArticle(prev => ({ ...prev, spotify_track_id: val }));
                    }}
                  />
                </div>

                <div className="settings-field">
                  <label>Direct Audio MP3 URL</label>
                  <input
                    type="text"
                    placeholder="https://example.com/song.mp3"
                    value={activeArticleData.audio_url || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (editingArticle) setEditingArticle(prev => ({ ...prev, audio_url: val }));
                      else                setNewArticle(prev => ({ ...prev, audio_url: val }));
                    }}
                  />
                  <div className="upload-btn-wrapper">
                    <button type="button" className="upload-action-btn">Upload Audio MP3</button>
                    <input 
                      type="file" 
                      accept="audio/*" 
                      onChange={(e) => {
                        if (e.target.files?.[0]) handleArticleAudioUpload(e.target.files[0]);
                      }}
                    />
                  </div>
                </div>
              </div>
            </details>
          </div>

          {/* Right panel: Live Preview */}
          <div className="markdown-editor-preview">
            <div className="preview-label">Live Reader Preview</div>
            <article 
              className={`article-reader-container ${activeArticleData.rtl ? 'rtl-layout' : ''}`}
              style={{
                padding: '4rem 2rem 6rem',
                minHeight: '100%',
                backgroundColor: 'var(--cotton)',
                color: 'var(--noir-black)',
                position: 'relative'
              }}
            >
              <div className="article-inner-content-wrapper">
                <header className="article-header">
                  <div className="article-header-content">
                    <div className="article-meta">
                      <span className="article-date">
                        {new Date(activeArticleData.published_at || Date.now()).toLocaleDateString('en-US', {
                          day: 'numeric', month: 'long', year: 'numeric'
                        })}
                      </span>
                      <span className="separator">•</span>
                      <span className="article-category">{activeArticleData.type || 'essay'}</span>
                    </div>

                    <h1 
                      className="article-title"
                      dangerouslySetInnerHTML={{ __html: previewTitleHtml || 'Untitled' }}
                    />
                    
                    <div 
                      className="article-intro-text"
                      dangerouslySetInnerHTML={{ __html: previewDescriptionHtml || 'No description teaser.' }}
                    />
                  </div>
                </header>

                <section className="article-body-section">
                  {activeArticleData.featured_image_url && (
                    <div className="preview-cover-image" style={{ marginBottom: '2.5rem', width: '100%' }}>
                      <img 
                        src={activeArticleData.featured_image_url} 
                        style={{ width: '100%', maxHeight: '420px', objectFit: 'cover', borderRadius: '4px' }} 
                        alt="Cover preview" 
                      />
                    </div>
                  )}

                  {(activeArticleData.spotify_track_id || activeArticleData.audio_url) && (
                    <div style={{ marginBottom: '3rem' }}>
                      <ArticleSpotifyPlayer 
                        trackId={activeArticleData.spotify_track_id} 
                        audioUrl={activeArticleData.audio_url} 
                      />
                    </div>
                  )}

                  <div 
                    className="article-content-body"
                    dangerouslySetInnerHTML={{ __html: previewContentHtml || 'Start writing to see the preview...' }}
                  />
                </section>
              </div>
            </article>
          </div>
        </div>

        {/* Upload progress toast */}
        {uploadingState.active && (
          <div className="upload-progress-toast">
            <div className="toast-header">
              <span className="toast-spinner" />
              <span className="toast-label">{uploadingState.label}</span>
              <span className="toast-percentage">{uploadingState.progress}%</span>
            </div>
            <div className="toast-progress-bar-bg">
              <div className="toast-progress-bar-fill" style={{ width: `${uploadingState.progress}%` }} />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────
  // B. Admin Panels Lists
  return (
    <div className="admin-container">
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="header-content" style={{ width: '100%' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <h1 className="page-title">
              control <br/>
              <span className="italic-accent">panel</span>
            </h1>
            <button onClick={handleLogout} className="cancel-btn" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem' }}>Sign Out</button>
          </div>
          <p className="page-intro">Interactive control panel linked to your Supabase database and storage bucket.</p>
        </div>
      </header>

      <div className="admin-tabs">
        <button className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')}>Manage Projects</button>
        <button className={`tab-btn ${activeTab === 'articles' ? 'active' : ''}`} onClick={() => setActiveTab('articles')}>Manage Articles</button>
      </div>

      <div className="admin-panel-content">
        {activeTab === 'projects' && (
          <div className="panel-section">
            <h2>Projects Directory</h2>

            {editingProject ? (
              <form onSubmit={handleUpdateProject} className="admin-form">
                <h3>Edit Project</h3>
                <input type="text" placeholder="Title" value={editingProject.title} onChange={(e) => setEditingProject({...editingProject, title: e.target.value})} required />
                <textarea placeholder="Description" value={editingProject.description} onChange={(e) => setEditingProject({...editingProject, description: e.target.value})} required rows={4} />
                <input type="text" placeholder="URL (e.g. https://...)" value={editingProject.url} onChange={(e) => setEditingProject({...editingProject, url: e.target.value})} />
                <input type="text" placeholder="Tags (comma separated, e.g. React, Next.js)" value={editingProject.tags} onChange={(e) => setEditingProject({...editingProject, tags: e.target.value})} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>Change Cover Image (Optional)</span>
                  <input type="file" accept="image/*" onChange={(e) => setEditCoverFile(e.target.files[0])} />
                  {editingProject.cover_url && (
                    <span style={{ fontSize: '0.8rem', color: 'green' }}>Current cover active: <a href={editingProject.cover_url} target="_blank" rel="noreferrer">View</a></span>
                  )}
                </div>
                <div className="form-actions">
                  <button type="submit" className="save-btn">Update Project</button>
                  <button type="button" className="cancel-btn" onClick={() => setEditingProject(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAddProject} className="admin-form">
                <h3>Add New Project</h3>
                <input type="text" placeholder="Title" value={newProject.title} onChange={(e) => setNewProject({...newProject, title: e.target.value})} required />
                <textarea placeholder="Description" value={newProject.description} onChange={(e) => setNewProject({...newProject, description: e.target.value})} required rows={4} />
                <input type="text" placeholder="URL" value={newProject.url} onChange={(e) => setNewProject({...newProject, url: e.target.value})} />
                <input type="text" placeholder="Tags (comma separated)" value={newProject.tags} onChange={(e) => setNewProject({...newProject, tags: e.target.value})} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>Cover Image (Optional)</span>
                  <input id="project-cover-input" type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files[0])} />
                </div>
                <button type="submit" className="save-btn">Add Project</button>
              </form>
            )}

            <div className="admin-items-list">
              <h3>Active Projects ({projects.length})</h3>
              <div className="list-wrapper">
                {projects.map(p => (
                  <div key={p.id} className="admin-item-row">
                    <div>
                      <strong>{p.title}</strong>
                      <p className="item-description">{p.description.slice(0, 100)}...</p>
                      {p.cover_url && (
                        <span style={{ fontSize: '0.75rem', padding: '0.1rem 0.4rem', backgroundColor: 'rgba(0,128,0,0.1)', color: 'green', borderRadius: '4px' }}>Has Cover</span>
                      )}
                    </div>
                    <div className="row-actions">
                      <button className="edit-btn" onClick={() => startEditProject(p)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDeleteProject(p.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'articles' && (
          <div className="panel-section" style={{ gridTemplateColumns: '1fr' }}>
            <div className="admin-items-list" style={{ maxWidth: '800px', margin: '0 auto', width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid rgba(27,23,23,0.1)', paddingBottom: '1rem' }}>
                <h3 style={{ margin: 0 }}>Active Articles ({articles.length})</h3>
                <button
                  type="button"
                  className="save-btn"
                  onClick={() => {
                    setIsWritingNewArticle(true);
                    if (typeof window !== 'undefined') window.history.pushState({}, '', '?new=true');
                  }}
                  style={{ padding: '0.6rem 1.5rem', fontSize: '0.85rem' }}
                >
                  + Write New Article
                </button>
              </div>
              <div className="list-wrapper">
                {articles.map(a => (
                  <div key={a.id} className="admin-item-row" style={{ padding: '1.5rem', marginBottom: '1rem' }}>
                    <div>
                      <strong style={{ fontSize: '1.2rem' }}>{a.title}</strong>
                      <p className="item-description" style={{ marginTop: '0.5rem' }}>{a.description}</p>
                    </div>
                    <div className="row-actions">
                      <button className="edit-btn" onClick={() => startEditArticle(a)}>Edit Article</button>
                      <button className="delete-btn" onClick={() => handleDeleteArticle(a.id)}>Delete</button>
                    </div>
                  </div>
                ))}
                {articles.length === 0 && <p style={{ textAlign: 'center', opacity: 0.5 }}>No articles published yet.</p>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
