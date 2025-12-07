// Journal App - Day 64
class JournalApp {
  constructor() {
    this.entries = this.loadEntries();
    this.currentEntryId = null;
    this.init();
  }

  init() {
    this.setupEventListeners();
    this.renderEntries();
    this.updateWordCount();
  }

  setupEventListeners() {
    // New entry button
    document.getElementById('newEntryBtn').addEventListener('click', () => this.createNewEntry());
    document.getElementById('welcomeNewEntryBtn').addEventListener('click', () => this.createNewEntry());

    // Editor inputs
    document.getElementById('entryTitle').addEventListener('input', () => {
      this.updateWordCount();
      this.autoSave();
    });
    document.getElementById('entryContent').addEventListener('input', () => {
      this.updateWordCount();
      this.autoSave();
    });

    // Save button
    document.getElementById('saveBtn').addEventListener('click', () => this.saveCurrentEntry());

    // Delete button
    document.getElementById('deleteBtn').addEventListener('click', () => this.showDeleteModal());

    // Delete modal
    document.getElementById('confirmDeleteBtn').addEventListener('click', () => this.deleteCurrentEntry());
    document.getElementById('cancelDeleteBtn').addEventListener('click', () => this.hideDeleteModal());

    // Search
    document.getElementById('searchInput').addEventListener('input', (e) => this.filterEntries(e.target.value));

    // Close modal on background click
    document.getElementById('deleteModal').addEventListener('click', (e) => {
      if (e.target.id === 'deleteModal') {
        this.hideDeleteModal();
      }
    });
  }

  loadEntries() {
    const stored = localStorage.getItem('journalEntries');
    if (stored) {
      return JSON.parse(stored);
    }
    // Return demo entries for first-time users
    return this.getDemoEntries();
  }

  getDemoEntries() {
    const now = new Date();
    const demoEntries = [
      {
        id: (now.getTime() - 86400000 * 2).toString(),
        title: 'Starting My 100 Days Journey',
        content: 'Today marks the beginning of an exciting journey! I\'ve decided to commit to 100 days of coding. The goal is to build something new every single day, no matter how small. I\'m feeling motivated and ready to push my boundaries. This journal will help me track my progress, document my learnings, and reflect on the challenges I face along the way. Let\'s see where this takes me!',
        createdAt: new Date(now.getTime() - 86400000 * 2).toISOString(),
        updatedAt: new Date(now.getTime() - 86400000 * 2).toISOString()
      },
      {
        id: (now.getTime() - 86400000).toString(),
        title: 'Reflections on Day 63',
        content: 'Just completed the survey form project. It was interesting working with multi-step forms and validation. I learned a lot about user experience design and how to make forms more engaging. The progress bar was a nice touch that helps users understand where they are in the process. Tomorrow I\'ll be working on a personal journal app - how fitting!',
        createdAt: new Date(now.getTime() - 86400000).toISOString(),
        updatedAt: new Date(now.getTime() - 86400000).toISOString()
      },
      {
        id: now.getTime().toString(),
        title: 'Building My Personal Journal',
        content: 'Working on day 64\'s project - a personal journal app! This is perfect because I can use it to document my journey. The app has a beautiful dark theme that\'s easy on the eyes. I\'m implementing features like auto-save, search functionality, and a clean editor interface. It\'s amazing how much I\'ve learned in just 64 days. The consistency is paying off!',
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      }
    ];
    
    // Save demo entries to localStorage
    localStorage.setItem('journalEntries', JSON.stringify(demoEntries));
    return demoEntries;
  }

  saveEntries() {
    localStorage.setItem('journalEntries', JSON.stringify(this.entries));
  }

  createNewEntry() {
    const newEntry = {
      id: Date.now().toString(),
      title: '',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.entries.unshift(newEntry);
    this.saveEntries();
    this.openEntry(newEntry.id);
    this.renderEntries();
    
    // Focus on title input
    setTimeout(() => {
      document.getElementById('entryTitle').focus();
    }, 100);
  }

  openEntry(entryId) {
    const entry = this.entries.find(e => e.id === entryId);
    if (!entry) return;

    this.currentEntryId = entryId;
    
    // Update UI
    document.getElementById('welcomeScreen').style.display = 'none';
    document.getElementById('editorView').style.display = 'flex';
    
    // Populate editor
    document.getElementById('entryTitle').value = entry.title || '';
    document.getElementById('entryContent').value = entry.content || '';
    document.getElementById('entryDate').textContent = this.formatDate(entry.updatedAt);
    
    // Update active state in sidebar
    document.querySelectorAll('.entry-item').forEach(item => {
      item.classList.remove('active');
    });
    const entryElement = document.querySelector(`[data-entry-id="${entryId}"]`);
    if (entryElement) {
      entryElement.classList.add('active');
    }
    
    this.updateWordCount();
  }

  saveCurrentEntry() {
    if (!this.currentEntryId) return;

    const entry = this.entries.find(e => e.id === this.currentEntryId);
    if (!entry) return;

    entry.title = document.getElementById('entryTitle').value.trim();
    entry.content = document.getElementById('entryContent').value.trim();
    entry.updatedAt = new Date().toISOString();

    this.saveEntries();
    this.renderEntries();
    
    // Show save feedback
    const saveBtn = document.getElementById('saveBtn');
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<span>✓</span> Saved';
    saveBtn.style.background = 'var(--success-color)';
    
    setTimeout(() => {
      saveBtn.innerHTML = originalText;
      saveBtn.style.background = '';
    }, 2000);
  }

  autoSave() {
    if (!this.currentEntryId) return;
    
    // Debounce auto-save
    clearTimeout(this.autoSaveTimeout);
    this.autoSaveTimeout = setTimeout(() => {
      this.saveCurrentEntry();
    }, 2000);
  }

  deleteCurrentEntry() {
    if (!this.currentEntryId) return;

    this.entries = this.entries.filter(e => e.id !== this.currentEntryId);
    this.saveEntries();
    this.currentEntryId = null;
    
    // Show welcome screen
    document.getElementById('welcomeScreen').style.display = 'flex';
    document.getElementById('editorView').style.display = 'none';
    
    // Clear editor
    document.getElementById('entryTitle').value = '';
    document.getElementById('entryContent').value = '';
    
    this.renderEntries();
    this.hideDeleteModal();
  }

  showDeleteModal() {
    document.getElementById('deleteModal').style.display = 'flex';
  }

  hideDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
  }

  filterEntries(searchTerm) {
    const term = searchTerm.toLowerCase().trim();
    const entryItems = document.querySelectorAll('.entry-item');
    
    if (!term) {
      entryItems.forEach(item => item.style.display = 'flex');
      return;
    }

    entryItems.forEach(item => {
      const entryId = item.getAttribute('data-entry-id');
      const entry = this.entries.find(e => e.id === entryId);
      
      if (entry) {
        const titleMatch = entry.title.toLowerCase().includes(term);
        const contentMatch = entry.content.toLowerCase().includes(term);
        item.style.display = (titleMatch || contentMatch) ? 'flex' : 'none';
      }
    });
  }

  renderEntries() {
    const entriesList = document.getElementById('entriesList');
    
    if (this.entries.length === 0) {
      entriesList.innerHTML = '<p class="empty-state">No entries yet. Create your first entry!</p>';
      return;
    }

    entriesList.innerHTML = this.entries
      .map(entry => {
        const preview = entry.content.substring(0, 100) || 'No content yet...';
        const title = entry.title || 'Untitled Entry';
        
        return `
          <div class="entry-item" data-entry-id="${entry.id}">
            <div class="entry-item-title">${this.escapeHtml(title)}</div>
            <div class="entry-item-preview">${this.escapeHtml(preview)}</div>
            <div class="entry-item-date">${this.formatDate(entry.updatedAt)}</div>
          </div>
        `;
      })
      .join('');

    // Add click listeners
    document.querySelectorAll('.entry-item').forEach(item => {
      item.addEventListener('click', () => {
        const entryId = item.getAttribute('data-entry-id');
        this.openEntry(entryId);
      });
    });
  }

  updateWordCount() {
    const content = document.getElementById('entryContent').value;
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    const chars = content.length;

    document.getElementById('wordCount').textContent = `${words} word${words !== 1 ? 's' : ''}`;
    document.getElementById('charCount').textContent = `${chars} character${chars !== 1 ? 's' : ''}`;
  }

  formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new JournalApp();
});

