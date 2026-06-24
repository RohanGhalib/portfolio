'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import './page.css';

export default function Admin() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Authentication State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('projects');
  
  // Projects state
  const [projects, setProjects] = useState([]);
  const [editingProject, setEditingProject] = useState(null);
  const [newProject, setNewProject] = useState({ title: '', description: '', url: '', tags: '' });
  const [coverFile, setCoverFile] = useState(null);
  const [editCoverFile, setEditCoverFile] = useState(null);

  // Articles state
  const [articles, setArticles] = useState([]);
  const [editingArticle, setEditingArticle] = useState(null);
  const [newArticle, setNewArticle] = useState({ title: '', description: '', content: '', spotify_track_id: '', audio_url: '', type: 'essay', rtl: false });
  const [audioFile, setAudioFile] = useState(null);
  const [editAudioFile, setEditAudioFile] = useState(null);
  const [uploadingState, setUploadingState] = useState({ active: false, progress: 0, label: '' });

  // Handle Authentication State Changes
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

  // Fetch DB Data when authenticated
  useEffect(() => {
    if (session) {
      fetchProjects();
      fetchArticles();
    }
  }, [session]);

  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from('projects')
      .select('id, title, description, url, tags, bgClass:bg_class, accentColor:accent_color, cover_url')
      .order('created_at', { ascending: true });
    
    if (error) {
      console.error('Error fetching projects:', error.message);
    } else {
      setProjects(data || []);
    }
  };

  const fetchArticles = async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('published_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching articles:', error.message);
    } else {
      setArticles(data || []);
    }
  };

  // Auth Actions
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setAuthError(error.message);
    }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // Upload Cover Image Helper
  const uploadCoverImage = async (file, projectId, onProgress) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${projectId}-${Date.now()}-cover.${fileExt}`;
    const filePath = `projects/${fileName}`;

    const { data, error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, file, { 
        upsert: true,
        onUploadProgress: onProgress
      });

    if (uploadError) {
      console.error("Supabase Storage Cover Upload Error Details:", uploadError);
      throw new Error(`Cover image upload failed: ${uploadError.message || JSON.stringify(uploadError)}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  // Upload Audio Helper
  const uploadAudioFile = async (file, articleId, onProgress) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${articleId}-${Date.now()}-audio.${fileExt}`;
    const filePath = `audio/${fileName}`;

    const { data, error: uploadError } = await supabase.storage
      .from('portfolio')
      .upload(filePath, file, { 
        contentType: 'audio/mpeg',
        upsert: false,
        onUploadProgress: onProgress
      });

    if (uploadError) {
      console.error("Supabase Storage Audio Upload Error Details:", uploadError);
      throw new Error(`Audio upload failed: ${uploadError.message || JSON.stringify(uploadError)}`);
    }

    const { data: { publicUrl } } = supabase.storage
      .from('portfolio')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  // Projects CRUD
  const handleAddProject = async (e) => {
    e.preventDefault();
    const tagsArray = newProject.tags.split(',').map(t => t.trim()).filter(Boolean);
    const projectId = newProject.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    try {
      let coverUrl = null;
      if (coverFile) {
        setUploadingState({ active: true, progress: 0, label: 'Uploading project cover image...' });
        coverUrl = await uploadCoverImage(coverFile, projectId, (progressEvent) => {
          const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          setUploadingState(prev => ({ ...prev, progress: percent }));
        });
      }

      const newDbProject = {
        id: projectId,
        title: newProject.title,
        description: newProject.description,
        url: newProject.url || '#',
        tags: tagsArray,
        bg_class: ['cherry-bg', 'noir-bg', 'cotton-bg'][Math.floor(Math.random() * 3)],
        accent_color: '#810100',
        cover_url: coverUrl
      };

      const { error } = await supabase
        .from('projects')
        .insert(newDbProject);

      if (error) throw error;

      setNewProject({ title: '', description: '', url: '', tags: '' });
      setCoverFile(null);
      // Reset file input value manually
      const fileInput = document.getElementById('project-cover-input');
      if (fileInput) fileInput.value = '';

      fetchProjects();
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingState({ active: false, progress: 0, label: '' });
    }
  };

  const handleDeleteProject = async (id) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', id);

    if (error) {
      alert(`Error deleting project: ${error.message}`);
    } else {
      fetchProjects();
    }
  };

  const startEditProject = (project) => {
    setEditingProject({
      ...project,
      tags: project.tags.join(', ')
    });
    setEditCoverFile(null);
  };

  const handleUpdateProject = async (e) => {
    e.preventDefault();
    try {
      let coverUrl = editingProject.cover_url;
      if (editCoverFile) {
        setUploadingState({ active: true, progress: 0, label: 'Uploading new project cover image...' });
        coverUrl = await uploadCoverImage(editCoverFile, editingProject.id, (progressEvent) => {
          const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          setUploadingState(prev => ({ ...prev, progress: percent }));
        });
      }

      const updatedFields = {
        title: editingProject.title,
        description: editingProject.description,
        url: editingProject.url,
        tags: editingProject.tags.split(',').map(t => t.trim()).filter(Boolean),
        cover_url: coverUrl
      };

      const { error } = await supabase
        .from('projects')
        .update(updatedFields)
        .eq('id', editingProject.id);

      if (error) throw error;

      setEditingProject(null);
      setEditCoverFile(null);
      fetchProjects();
    } catch (err) {
      alert(err.message);
    } finally {
      setUploadingState({ active: false, progress: 0, label: '' });
    }
  };

  // Articles CRUD
  const handleAddArticle = async (e) => {
    e.preventDefault();
    const articleId = newArticle.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    try {
      let audioUrl = newArticle.audio_url || null;
      if (audioFile) {
        setUploadingState({ active: true, progress: 0, label: 'Uploading article audio file...' });
        audioUrl = await uploadAudioFile(audioFile, articleId, (progressEvent) => {
          const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          setUploadingState(prev => ({ ...prev, progress: percent }));
        });
      }

      const newDbArticle = {
        id: articleId,
        title: newArticle.title,
        description: newArticle.description,
        content: newArticle.content,
        spotify_track_id: newArticle.spotify_track_id || null,
        audio_url: audioUrl,
        published_at: new Date().toISOString(),
        type: newArticle.type || 'essay',
        rtl: newArticle.rtl || false
      };

      const { error } = await supabase
        .from('articles')
        .insert(newDbArticle);

      if (error) throw error;

      setNewArticle({ title: '', description: '', content: '', spotify_track_id: '', audio_url: '', type: 'essay', rtl: false });
      setAudioFile(null);
      
      const fileInput = document.getElementById('article-audio-input');
      if (fileInput) fileInput.value = '';

      fetchArticles();
    } catch (err) {
      alert(`Error publishing article: ${err.message}`);
    } finally {
      setUploadingState({ active: false, progress: 0, label: '' });
    }
  };

  const handleDeleteArticle = async (id) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', id);

    if (error) {
      alert(`Error deleting article: ${error.message}`);
    } else {
      fetchArticles();
    }
  };

  const startEditArticle = (article) => {
    setEditingArticle({
      ...article,
      type: article.type || 'essay',
      rtl: article.rtl || false,
      audio_url: article.audio_url || ''
    });
    setEditAudioFile(null);
  };

  const handleUpdateArticle = async (e) => {
    e.preventDefault();
    
    try {
      let audioUrl = editingArticle.audio_url || null;
      if (editAudioFile) {
        setUploadingState({ active: true, progress: 0, label: 'Uploading new article audio file...' });
        audioUrl = await uploadAudioFile(editAudioFile, editingArticle.id, (progressEvent) => {
          const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
          setUploadingState(prev => ({ ...prev, progress: percent }));
        });
      }

      const updatedFields = {
        title: editingArticle.title,
        description: editingArticle.description,
        content: editingArticle.content,
        spotify_track_id: editingArticle.spotify_track_id || null,
        audio_url: audioUrl,
        type: editingArticle.type || 'essay',
        rtl: editingArticle.rtl || false
      };

      const { error } = await supabase
        .from('articles')
        .update(updatedFields)
        .eq('id', editingArticle.id);

      if (error) throw error;

      setEditingArticle(null);
      setEditAudioFile(null);
      
      const fileInput = document.getElementById('edit-article-audio-input');
      if (fileInput) fileInput.value = '';

      fetchArticles();
    } catch (err) {
      alert(`Error updating article: ${err.message}`);
    } finally {
      setUploadingState({ active: false, progress: 0, label: '' });
    }
  };

  if (loading) {
    return (
      <div className="admin-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p style={{ fontFamily: 'Arial, sans-serif', fontSize: '1.2rem', opacity: 0.6 }}>Loading panel...</p>
      </div>
    );
  }

  // Render Login UI if unauthenticated
  if (!session) {
    return (
      <div className="admin-container">
        <header className="page-header" style={{ textAlign: 'center' }}>
          <Link href="/" className="back-link">← back home</Link>
          <h1 className="page-title" style={{ fontSize: '4rem', marginTop: '2rem' }}>
            admin <span className="italic-accent">access</span>
          </h1>
        </header>

        <div className="login-card-wrapper" style={{ maxWidth: '450px', margin: '0 auto' }}>
          <form onSubmit={handleLogin} className="admin-form">
            <h3>Sign In</h3>
            <p style={{ fontSize: '0.9rem', opacity: 0.7, marginBottom: '0.5rem' }}>
              Authorize to make persistent database modifications.
            </p>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {authError && (
              <p style={{ color: 'var(--cherry-red)', fontSize: '0.9rem', margin: 0 }}>
                {authError}
              </p>
            )}
            <button type="submit" className="save-btn" disabled={authLoading}>
              {authLoading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Render Admin Dashboard if authenticated
  return (
    <div className="admin-container">
      <header className="page-header">
        <div className="header-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Link href="/" className="back-link">← back home</Link>
            <button onClick={handleLogout} className="cancel-btn" style={{ padding: '0.5rem 1.2rem', fontSize: '0.8rem' }}>
              Sign Out
            </button>
          </div>
          <h1 className="page-title">
            admin <br/>
            <span className="italic-accent">dashboard</span>
          </h1>
          <p className="page-intro">
            Interactive control panel linked to your Supabase database and storage bucket.
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab-btn ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Manage Projects
        </button>
        <button
          className={`tab-btn ${activeTab === 'articles' ? 'active' : ''}`}
          onClick={() => setActiveTab('articles')}
        >
          Manage Articles
        </button>
      </div>

      {/* Content Panels */}
      <div className="admin-panel-content">
        {activeTab === 'projects' && (
          <div className="panel-section">
            <h2>Projects Directory</h2>
            
            {/* Project edit form */}
            {editingProject ? (
              <form onSubmit={handleUpdateProject} className="admin-form">
                <h3>Edit Project</h3>
                <input
                  type="text"
                  placeholder="Title"
                  value={editingProject.title}
                  onChange={(e) => setEditingProject({...editingProject, title: e.target.value})}
                  required
                />
                <textarea
                  placeholder="Description"
                  value={editingProject.description}
                  onChange={(e) => setEditingProject({...editingProject, description: e.target.value})}
                  required
                  rows={4}
                />
                <input
                  type="text"
                  placeholder="URL (e.g. https://...)"
                  value={editingProject.url}
                  onChange={(e) => setEditingProject({...editingProject, url: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Tags (comma separated, e.g. React, Next.js)"
                  value={editingProject.tags}
                  onChange={(e) => setEditingProject({...editingProject, tags: e.target.value})}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>Change Cover Image (Optional)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setEditCoverFile(e.target.files[0])}
                  />
                  {editingProject.cover_url && (
                    <span style={{ fontSize: '0.8rem', color: 'green' }}>
                      Current cover active: <a href={editingProject.cover_url} target="_blank" rel="noreferrer">View</a>
                    </span>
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
                <input
                  type="text"
                  placeholder="Title"
                  value={newProject.title}
                  onChange={(e) => setNewProject({...newProject, title: e.target.value})}
                  required
                />
                <textarea
                  placeholder="Description"
                  value={newProject.description}
                  onChange={(e) => setNewProject({...newProject, description: e.target.value})}
                  required
                  rows={4}
                />
                <input
                  type="text"
                  placeholder="URL"
                  value={newProject.url}
                  onChange={(e) => setNewProject({...newProject, url: e.target.value})}
                />
                <input
                  type="text"
                  placeholder="Tags (comma separated)"
                  value={newProject.tags}
                  onChange={(e) => setNewProject({...newProject, tags: e.target.value})}
                />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontSize: '0.85rem', opacity: 0.7 }}>Cover Image (Optional)</span>
                  <input
                    id="project-cover-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCoverFile(e.target.files[0])}
                  />
                </div>
                <button type="submit" className="save-btn">Add Project</button>
              </form>
            )}

            {/* List */}
            <div className="admin-items-list">
              <h3>Active Projects ({projects.length})</h3>
              <div className="list-wrapper">
                {projects.map(p => (
                  <div key={p.id} className="admin-item-row">
                    <div>
                      <strong>{p.title}</strong>
                      <p className="item-description">{p.description.slice(0, 100)}...</p>
                      {p.cover_url && (
                        <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '0.75rem', padding: '0.1rem 0.4rem', backgroundColor: 'rgba(0,128,0,0.1)', color: 'green', borderRadius: '4px' }}>
                            Has Cover
                          </span>
                        </div>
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
          <div className="panel-section">
            <h2>Articles Library</h2>

            {/* Article edit form */}
            {editingArticle ? (
              <form onSubmit={handleUpdateArticle} className="admin-form">
                <h3>Edit Article</h3>
                <div className="form-field">
                  <label>Title</label>
                  <input
                    type="text"
                    placeholder="Title"
                    value={editingArticle.title}
                    onChange={(e) => setEditingArticle({...editingArticle, title: e.target.value})}
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Summary Teaser</label>
                  <textarea
                    placeholder="Summary Teaser"
                    value={editingArticle.description}
                    onChange={(e) => setEditingArticle({...editingArticle, description: e.target.value})}
                    required
                    rows={3}
                  />
                </div>
                <div className="form-row-group">
                  <div className="form-field">
                    <label>Article Type</label>
                    <select
                      value={['essay', 'poem', 'article'].includes(editingArticle.type) ? editingArticle.type : 'custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'custom') {
                          setEditingArticle({...editingArticle, type: ''});
                        } else {
                          setEditingArticle({...editingArticle, type: val});
                        }
                      }}
                    >
                      <option value="essay">Essay</option>
                      <option value="poem">Poem</option>
                      <option value="article">Article</option>
                      <option value="custom">Custom...</option>
                    </select>
                  </div>
                  
                  {!['essay', 'poem', 'article'].includes(editingArticle.type) && (
                    <div className="form-field">
                      <label>Custom Type Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Critique, Journal"
                        value={editingArticle.type}
                        onChange={(e) => setEditingArticle({...editingArticle, type: e.target.value})}
                        required
                      />
                    </div>
                  )}
                </div>
                <div className="form-field">
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={editingArticle.rtl || false}
                      onChange={(e) => setEditingArticle({...editingArticle, rtl: e.target.checked})}
                    />
                    <span>RTL Layout (Right-to-Left)</span>
                  </label>
                </div>
                <div className="form-field">
                  <label>Spotify Track ID</label>
                  <input
                    type="text"
                    placeholder="Spotify Track ID (e.g., 4pt5szIljxPTOfwfcyttkq)"
                    value={editingArticle.spotify_track_id || ''}
                    onChange={(e) => setEditingArticle({...editingArticle, spotify_track_id: e.target.value})}
                  />
                </div>
                <div className="form-field">
                  <label>Audio File Link (R2 / External MP3 URL)</label>
                  <input
                    type="text"
                    placeholder="e.g. https://r2.rohanghalib.com/audio/song.mp3"
                    value={editingArticle.audio_url || ''}
                    onChange={(e) => setEditingArticle({...editingArticle, audio_url: e.target.value})}
                  />
                </div>
                <div className="form-field">
                  <label>Or Upload MP3 File (saved to Supabase Storage)</label>
                  <input
                    id="edit-article-audio-input"
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/*"
                    onChange={(e) => setEditAudioFile(e.target.files[0])}
                  />
                  {editingArticle.audio_url && (
                    <span style={{ fontSize: '0.8rem', color: 'green', marginTop: '0.25rem', display: 'block' }}>
                      Current audio linked: <a href={editingArticle.audio_url} target="_blank" rel="noreferrer">Listen</a>
                    </span>
                  )}
                </div>
                <div className="form-field">
                  <label>Content (Markdown & HTML support)</label>
                  <textarea
                    placeholder="Content (Markdown & HTML support)"
                    value={editingArticle.content}
                    onChange={(e) => setEditingArticle({...editingArticle, content: e.target.value})}
                    required
                    rows={8}
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="save-btn">Update Article</button>
                  <button type="button" className="cancel-btn" onClick={() => setEditingArticle(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAddArticle} className="admin-form">
                <h3>Write New Article</h3>
                <div className="form-field">
                  <label>Title</label>
                  <input
                    type="text"
                    placeholder="Title"
                    value={newArticle.title}
                    onChange={(e) => setNewArticle({...newArticle, title: e.target.value})}
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Summary Teaser</label>
                  <textarea
                    placeholder="Summary Teaser"
                    value={newArticle.description}
                    onChange={(e) => setNewArticle({...newArticle, description: e.target.value})}
                    required
                    rows={3}
                  />
                </div>
                <div className="form-row-group">
                  <div className="form-field">
                    <label>Article Type</label>
                    <select
                      value={['essay', 'poem', 'article'].includes(newArticle.type) ? newArticle.type : 'custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'custom') {
                          setNewArticle({...newArticle, type: ''});
                        } else {
                          setNewArticle({...newArticle, type: val});
                        }
                      }}
                    >
                      <option value="essay">Essay</option>
                      <option value="poem">Poem</option>
                      <option value="article">Article</option>
                      <option value="custom">Custom...</option>
                    </select>
                  </div>
                  
                  {!['essay', 'poem', 'article'].includes(newArticle.type) && (
                    <div className="form-field">
                      <label>Custom Type Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Critique, Journal"
                        value={newArticle.type}
                        onChange={(e) => setNewArticle({...newArticle, type: e.target.value})}
                        required
                      />
                    </div>
                  )}
                </div>
                <div className="form-field">
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={newArticle.rtl || false}
                      onChange={(e) => setNewArticle({...newArticle, rtl: e.target.checked})}
                    />
                    <span>RTL Layout (Right-to-Left)</span>
                  </label>
                </div>
                <div className="form-field">
                  <label>Spotify Track ID</label>
                  <input
                    type="text"
                    placeholder="Spotify Track ID (e.g., 4pt5szIljxPTOfwfcyttkq)"
                    value={newArticle.spotify_track_id || ''}
                    onChange={(e) => setNewArticle({...newArticle, spotify_track_id: e.target.value})}
                  />
                </div>
                <div className="form-field">
                  <label>Audio File Link (R2 / External MP3 URL)</label>
                  <input
                    type="text"
                    placeholder="e.g. https://r2.rohanghalib.com/audio/song.mp3"
                    value={newArticle.audio_url || ''}
                    onChange={(e) => setNewArticle({...newArticle, audio_url: e.target.value})}
                  />
                </div>
                <div className="form-field">
                  <label>Or Upload MP3 File (saved to Supabase Storage)</label>
                  <input
                    id="article-audio-input"
                    type="file"
                    accept="audio/mpeg,audio/mp3,audio/*"
                    onChange={(e) => setAudioFile(e.target.files[0])}
                  />
                </div>
                <div className="form-field">
                  <label>Content (Markdown & HTML support)</label>
                  <textarea
                    placeholder="Content (Markdown & HTML support)"
                    value={newArticle.content}
                    onChange={(e) => setNewArticle({...newArticle, content: e.target.value})}
                    required
                    rows={8}
                  />
                </div>
                <button type="submit" className="save-btn">Publish Article</button>
              </form>
            )}

            {/* List */}
            <div className="admin-items-list">
              <h3>Active Articles ({articles.length})</h3>
              <div className="list-wrapper">
                {articles.map(a => (
                  <div key={a.id} className="admin-item-row">
                    <div>
                      <strong>{a.title}</strong>
                      <p className="item-description">{a.description.slice(0, 100)}...</p>
                    </div>
                    <div className="row-actions">
                      <button className="edit-btn" onClick={() => startEditArticle(a)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDeleteArticle(a.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {uploadingState.active && (
        <div className="upload-progress-toast">
          <div className="toast-header">
            <span className="toast-spinner"></span>
            <span className="toast-label">{uploadingState.label}</span>
            <span className="toast-percentage">{uploadingState.progress}%</span>
          </div>
          <div className="toast-progress-bar-bg">
            <div 
              className="toast-progress-bar-fill" 
              style={{ width: `${uploadingState.progress}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
}
