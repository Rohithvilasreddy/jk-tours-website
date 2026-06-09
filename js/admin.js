document.addEventListener('DOMContentLoaded', () => {
  
  let allBookings = [];
  let soundEnabled = true;
  let audioCtx = null;

  // DOM Elements
  const connectionStatus = document.getElementById('connectionStatus');
  const soundToggle = document.getElementById('soundToggle');
  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');
  const dateFilter = document.getElementById('dateFilter');
  const clearFiltersBtn = document.getElementById('clearFilters');
  
  const statTotal = document.getElementById('statTotal');
  const statPending = document.getElementById('statPending');
  const statConfirmed = document.getElementById('statConfirmed');
  const statCompleted = document.getElementById('statCompleted');
  
  const bookingsTableBody = document.getElementById('bookingsTableBody');
  const adminToast = document.getElementById('adminToast');
  const toastContent = document.getElementById('toastContent');
  const toastClose = document.getElementById('toastClose');

  // Initialize Lucide icons on demand
  function refreshIcons() {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }
  }

  // 1. WebSocket Setup with Socket.io
  // Socket.io client script is loaded in HTML, so io() will connect back to the host serving the page.
  const socket = io();

  socket.on('connect', () => {
    connectionStatus.classList.add('connected');
    const statusText = connectionStatus.querySelector('.status-text');
    if (statusText) statusText.textContent = 'Connected';
    console.log('Connected to real-time booking updates.');
  });

  socket.on('disconnect', () => {
    connectionStatus.classList.remove('connected');
    const statusText = connectionStatus.querySelector('.status-text');
    if (statusText) statusText.textContent = 'Disconnected';
    console.warn('Real-time connection lost.');
  });

  // 2. Fetch Initial Bookings
  async function fetchBookings() {
    try {
      const response = await fetch('/api/bookings');
      if (!response.ok) {
        throw new Error('Server response error');
      }
      allBookings = await response.json();
      updateDashboard();
    } catch (error) {
      console.error('Error loading bookings:', error);
      bookingsTableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center" style="padding: 40px; color: var(--status-cancelled)">
            <i data-lucide="alert-triangle" style="font-size: 2rem; margin-bottom:10px;"></i>
            <p>Failed to load bookings from database. Please check if backend server is running.</p>
          </td>
        </tr>
      `;
      refreshIcons();
    }
  }

  // 3. Update Dashboard Stats & Render Table
  function updateDashboard() {
    calculateStats();
    renderBookingsTable();
  }

  function calculateStats() {
    const total = allBookings.length;
    const pending = allBookings.filter(b => b.status === 'Pending').length;
    const confirmed = allBookings.filter(b => b.status === 'Confirmed').length;
    const completed = allBookings.filter(b => b.status === 'Completed').length;

    statTotal.textContent = total;
    statPending.textContent = pending;
    statConfirmed.textContent = confirmed;
    statCompleted.textContent = completed;
  }

  // Helper to format ISO date strings to human-readable strings
  function formatDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }) + ' ' + date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  // Helper to clean dates from picker to match YYYY-MM-DD
  function formatTravelDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  function renderBookingsTable(highlightId = null) {
    const query = searchInput.value.toLowerCase();
    const status = statusFilter.value;
    const dateVal = dateFilter.value; // YYYY-MM-DD format

    // Filter bookings list
    const filteredBookings = allBookings.filter(b => {
      // Search text match
      const textMatch = 
        b.id.toLowerCase().includes(query) ||
        b.name.toLowerCase().includes(query) ||
        b.phone.toLowerCase().includes(query) ||
        b.pickup.toLowerCase().includes(query) ||
        b.destination.toLowerCase().includes(query) ||
        (b.service && b.service.toLowerCase().includes(query)) ||
        (b.message && b.message.toLowerCase().includes(query));
      
      // Status match
      const statusMatch = (status === 'All') || (b.status === status);
      
      // Date match
      let dateMatch = true;
      if (dateVal) {
        // Compare travel date (b.date is YYYY-MM-DD string from date input)
        dateMatch = (b.date === dateVal);
      }

      return textMatch && statusMatch && dateMatch;
    });

    if (filteredBookings.length === 0) {
      bookingsTableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center" style="padding: 60px 20px;">
            <div class="empty-state">
              <i data-lucide="inbox"></i>
              <p>No bookings found matching current filters.</p>
            </div>
          </td>
        </tr>
      `;
      refreshIcons();
      return;
    }

    bookingsTableBody.innerHTML = filteredBookings.map(b => {
      const isNew = b.id === highlightId ? 'class="new-row"' : '';
      
      return `
        <tr ${isNew} data-id="${b.id}">
          <td>
            <div class="cust-info">
              <h4>${b.id}</h4>
              <p>${formatDate(b.createdAt)}</p>
            </div>
          </td>
          <td>
            <div class="cust-info">
              <h4>${escapeHTML(b.name)}</h4>
              <p><i data-lucide="phone" style="width:12px; height:12px; display:inline; margin-right:4px;"></i>${escapeHTML(b.phone)}</p>
            </div>
          </td>
          <td>
            <div class="route-info">
              <div class="route-loc pickup">
                <i data-lucide="circle-dot"></i> <span>${escapeHTML(b.pickup)}</span>
              </div>
              <div class="route-loc dest">
                <i data-lucide="navigation-2"></i> <span>${escapeHTML(b.destination)}</span>
              </div>
            </div>
          </td>
          <td>
            <div class="route-info">
              <div class="date-badge">
                <i data-lucide="calendar" style="width:14px; height:14px;"></i>
                <span>${formatTravelDate(b.date)}</span>
              </div>
              <div style="margin-top: 4px; display: flex; flex-direction: column; gap: 4px;">
                <span class="fleet-badge" style="background-color: rgba(220, 166, 61, 0.1); border-color: rgba(220, 166, 61, 0.25); color: var(--brand-secondary); display: inline-block; width: max-content;">${escapeHTML(b.service || 'Local Cab Services')}</span>
                <span class="fleet-badge" style="display: inline-block; width: max-content;">${escapeHTML(b.vehicle)}</span>
              </div>
            </div>
          </td>
          <td style="max-width: 200px; font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: normal;">
            ${escapeHTML(b.message) || '<span style="color:var(--text-light)">N/A</span>'}
          </td>
          <td>
            <select class="inline-select" onchange="changeBookingStatus('${b.id}', this.value)">
              <option value="Pending" ${b.status === 'Pending' ? 'selected' : ''}>Pending</option>
              <option value="Confirmed" ${b.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
              <option value="Completed" ${b.status === 'Completed' ? 'selected' : ''}>Completed</option>
              <option value="Cancelled" ${b.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </td>
          <td>
            <div class="actions-cell">
              <a href="tel:${b.phone}" class="action-btn btn-call-cust" title="Call Customer">
                <i data-lucide="phone"></i>
              </a>
              <a href="${getWhatsAppLink(b)}" target="_blank" class="action-btn btn-wa-cust" title="WhatsApp Chat">
                <i data-lucide="message-circle"></i>
              </a>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    refreshIcons();
  }

  // Helper to escape HTML tags to prevent XSS
  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  // Create customized WhatsApp deep link for admin coordinator
  function getWhatsAppLink(b) {
    const greeting = `Hi ${b.name}, this is JK Tours regarding your booking request ${b.id} from ${b.pickup} to ${b.destination} on ${formatTravelDate(b.date)}. We are confirming driver details shortly.`;
    return `https://wa.me/91${b.phone.replace(/\D/g,'')}?text=${encodeURIComponent(greeting)}`;
  }

  // 4. API Request: Update Booking Status
  window.changeBookingStatus = async function(id, newStatus) {
    try {
      const response = await fetch(`/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update status on server');
      }
      
      // Let the socket broadcast update our local array state, or update immediately
      const updatedBooking = await response.json();
      const idx = allBookings.findIndex(b => b.id === id);
      if (idx !== -1) {
        allBookings[idx].status = updatedBooking.status;
        calculateStats();
      }
    } catch (error) {
      console.error('Error changing status:', error);
      alert('Error updating booking status. Please try again.');
      fetchBookings(); // Reload to sync with db state
    }
  };

  // 5. Sound alerts using Web Audio API (No files required!)
  function playNotificationSound() {
    if (!soundEnabled) return;
    
    try {
      // Lazy init AudioContext to comply with browser user-gesture policies
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }

      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      // Play double-chime synth sound
      const playChime = (frequency, timeOffset, duration) => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(frequency, audioCtx.currentTime + timeOffset);
        
        // Volume envelope: fade-out
        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime + timeOffset);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + timeOffset + duration);
        
        osc.start(audioCtx.currentTime + timeOffset);
        osc.stop(audioCtx.currentTime + timeOffset + duration);
      };

      // Play C5 (523.25 Hz) immediately, followed by E5 (659.25 Hz) after 0.15s
      playChime(523.25, 0, 0.4);
      playChime(659.25, 0.15, 0.5);

    } catch (error) {
      console.warn('Web Audio playback failed:', error);
    }
  }

  // Sound Toggle Control
  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    const icon = soundToggle.querySelector('i');
    const label = soundToggle.querySelector('span');

    if (soundEnabled) {
      soundToggle.classList.remove('muted');
      label.textContent = 'Sound: ON';
      if (icon) {
        icon.classList.remove('volume-x');
        icon.classList.add('volume-2');
      }
      // Quick test sound
      playNotificationSound();
    } else {
      soundToggle.classList.add('muted');
      label.textContent = 'Sound: OFF';
      if (icon) {
        icon.classList.remove('volume-2');
        icon.classList.add('volume-x');
      }
    }
    refreshIcons();
  });

  // 6. Socket.io Event Listeners (Real-Time triggers)
  
  // A. Event: New booking submitted
  socket.on('newBooking', (newBooking) => {
    console.log('Real-time: New booking received!', newBooking);
    
    // Add to local array cache
    allBookings.unshift(newBooking);
    
    // Update display & highlight
    updateDashboard();
    renderBookingsTable(newBooking.id);
    
    // Sound chime
    playNotificationSound();
    
    // Show toast notifier
    showToastNotification(newBooking);
  });

  // B. Event: Another user changed status
  socket.on('bookingStatusUpdated', (updatedBooking) => {
    console.log('Real-time: Booking status updated!', updatedBooking);
    
    const idx = allBookings.findIndex(b => b.id === updatedBooking.id);
    if (idx !== -1) {
      allBookings[idx].status = updatedBooking.status;
      updateDashboard();
      
      // Select the row visually if on screen
      const row = document.querySelector(`tr[data-id="${updatedBooking.id}"]`);
      if (row) {
        const select = row.querySelector('.inline-select');
        if (select) select.value = updatedBooking.status;
        
        row.classList.add('new-row');
        setTimeout(() => row.classList.remove('new-row'), 3000);
      }
    }
  });

  // Toast Control Helper
  function showToastNotification(booking) {
    if (adminToast && toastContent) {
      toastContent.innerHTML = `
        <h4>New Cab Request Received!</h4>
        <p><strong>${escapeHTML(booking.name)}</strong> is requesting a <strong>${escapeHTML(booking.vehicle)}</strong> from ${escapeHTML(booking.pickup)} to ${escapeHTML(booking.destination)} on ${formatTravelDate(booking.date)}.</p>
        <div style="margin-top: 8px;">
          <a href="#bookingsTable" class="btn-whatsapp-chat" style="padding: 4px 8px; font-size: 0.75rem; text-decoration: none; border-radius: 4px;" onclick="focusOnBooking('${booking.id}')">View Details</a>
        </div>
      `;
      adminToast.classList.add('active');
      
      // Auto-hide toast after 8 seconds
      setTimeout(() => {
        adminToast.classList.remove('active');
      }, 8000);
    }
  }

  window.focusOnBooking = function(id) {
    adminToast.classList.remove('active');
    const row = document.querySelector(`tr[data-id="${id}"]`);
    if (row) {
      row.scrollIntoView({ behavior: 'smooth', block: 'center' });
      row.classList.add('new-row');
      setTimeout(() => row.classList.remove('new-row'), 3000);
    }
  };

  if (toastClose) {
    toastClose.addEventListener('click', () => {
      adminToast.classList.remove('active');
    });
  }

  // 7. Filters & Toolbar events
  searchInput.addEventListener('input', () => renderBookingsTable());
  statusFilter.addEventListener('change', () => renderBookingsTable());
  dateFilter.addEventListener('change', () => renderBookingsTable());

  clearFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    statusFilter.value = 'All';
    dateFilter.value = '';
    renderBookingsTable();
  });

  // Initial load execution
  fetchBookings();
});
