(function () {
  const state = {
    members: [],
    editingIndex: null,
  };

  const teamTableBody = document.getElementById('teamTableBody');
  const activityList = document.getElementById('activityList');
  const memberModal = document.getElementById('memberModal');
  const modalTitle = document.getElementById('modalTitle');
  const memberForm = document.getElementById('memberForm');
  const memberName = document.getElementById('memberName');
  const memberRole = document.getElementById('memberRole');
  const memberStatus = document.getElementById('memberStatus');
  const memberPhoto = document.getElementById('memberPhoto');
  const searchInput = document.querySelector('.search-wrap input');
  const toastContainer = document.getElementById('toastContainer');

  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function openModal({ title, member = null, index = null }) {
    state.editingIndex = index;
    modalTitle.textContent = title;
    memberName.value = member?.name || '';
    memberRole.value = member?.role || '';
    memberStatus.value = member?.status || 'Active';
    memberPhoto.value = member?.photo || '';
    memberModal.classList.add('open');
    memberModal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    state.editingIndex = null;
    memberModal.classList.remove('open');
    memberModal.setAttribute('aria-hidden', 'true');
    memberForm.reset();
  }

  function renderTeamTable(filter = '') {
    teamTableBody.innerHTML = '';
    state.members
      .filter((member) => member.name.toLowerCase().includes(filter.toLowerCase()) || member.role.toLowerCase().includes(filter.toLowerCase()))
      .forEach((member, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td><img src="${member.photo}" alt="${member.name}" class="member-photo" /></td>
          <td>${member.name}</td>
          <td>${member.role}</td>
          <td><span class="status-pill ${member.status.toLowerCase()}">${member.status}</span></td>
          <td>
            <button class="table-btn edit-btn" data-index="${index}">Edit</button>
            <button class="table-btn delete-btn" data-index="${index}">Delete</button>
          </td>
        `;
        teamTableBody.appendChild(row);
      });
  }

  function renderActivityFeed(items) {
    activityList.innerHTML = '';
    items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'activity-item';
      li.innerHTML = `
        <span class="activity-dot"></span>
        <div>
          <p>${item}</p>
          <small>${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
        </div>
      `;
      activityList.appendChild(li);
    });
  }

  function attachEvents() {
    document.getElementById('notificationsBtn').addEventListener('click', () => {
      showToast('Notifications loaded. No critical alerts.');
    });

    document.getElementById('newReportBtn').addEventListener('click', () => {
      showToast('Generating the latest operational report...');
    });

    document.getElementById('syncBtn').addEventListener('click', () => {
      showToast('Syncing with backend services...');
      setTimeout(() => showToast('Sync complete. All systems up to date.'), 1000);
    });

    document.getElementById('addMemberBtn').addEventListener('click', () => {
      openModal({ title: 'Add New Member' });
    });

    document.querySelectorAll('.action-card').forEach((card) => {
      card.addEventListener('click', () => {
        const action = card.dataset.action;
        const actionMap = {
          'add-member': 'Opening the member creation workflow...',
          'create-post': 'Opening content editor...',
          'upload-media': 'Uploading media to the library...',
          'view-analytics': 'Refreshing analytics dashboard...',
          'system-settings': 'Opening system settings...',
          'manage-admins': 'Accessing admin control panel...',
        };
        showToast(actionMap[action] || 'Action executed.');
        if (action === 'add-member') openModal({ title: 'Add New Member' });
      });
    });

    memberTableListener();

    memberForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const member = {
        photo: memberPhoto.value.trim(),
        name: memberName.value.trim(),
        role: memberRole.value.trim(),
        status: memberStatus.value,
      };

      if (!member.name || !member.role || !member.photo) {
        showToast('Please complete all member fields.');
        return;
      }

      if (state.editingIndex === null) {
        await AdminBackend.addMember(member);
        showToast('New team member added successfully.');
      } else {
        await AdminBackend.updateMember(state.editingIndex, member);
        showToast('Team member updated successfully.');
      }

      await loadMembers();
      closeModal();
    });

    memberModal.addEventListener('click', (event) => {
      if (event.target.dataset.action === 'close') {
        closeModal();
      }
    });

    searchInput.addEventListener('input', (event) => {
      renderTeamTable(event.target.value);
    });
  }

  function memberTableListener() {
    teamTableBody.addEventListener('click', async (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const index = Number(button.dataset.index);

      if (button.classList.contains('edit-btn')) {
        const member = state.members[index];
        openModal({ title: 'Edit Member', member, index });
      }

      if (button.classList.contains('delete-btn')) {
        const confirmed = confirm('Delete this team member?');
        if (!confirmed) return;
        await AdminBackend.deleteMember(index);
        showToast('Member removed from team.');
        await loadMembers();
      }
    });
  }

  async function loadMembers() {
    state.members = await AdminBackend.fetchMembers();
    renderTeamTable(searchInput.value || '');
  }

  async function initializeDashboard() {
    await loadMembers();
    const activityItems = await AdminBackend.fetchActivityItems();
    renderActivityFeed(activityItems);
    const chartData = await AdminBackend.fetchChartData();
    drawVisitorsChart(chartData);
    attachEvents();
  }

  function drawVisitorsChart(chartData) {
    const canvas = document.getElementById('visitorsChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;

    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.85)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(59, 130, 246, 0.4)';
    ctx.shadowBlur = 20;

    const max = Math.max(...chartData);
    const stepX = (width - padding * 2) / (chartData.length - 1);
    const points = chartData.map((value, index) => ({
      x: padding + stepX * index,
      y: height - padding - (value / max) * (height - padding * 2),
    }));

    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.stroke();

    ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.lineTo(points[points.length - 1].x, height - padding);
    ctx.lineTo(points[0].x, height - padding);
    ctx.closePath();
    ctx.fill();

    points.forEach((point) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#0ea5e9';
      ctx.fill();
      ctx.strokeStyle = '#0284c7';
      ctx.stroke();
    });
  }

  document.addEventListener('DOMContentLoaded', initializeDashboard);
})();