const AdminBackend = (function () {
  const STORAGE_KEY = 'vertex-team-members';

  const defaultMembers = [
    {
      photo: 'Team Leader.png',
      name: 'Lucious G',
      role: 'Team Leader',
      status: 'Active',
    },
    {
      photo: 'Project Manager.png',
      name: 'Joshua S {Jayl Essence}',
      role: 'Project Manager',
      status: 'Active',
    },
    {
      photo: 'FrontEnd Developer.png',
      name: 'Gabriel H {Wantae}',
      role: 'Frontend Developer',
      status: 'Active',
    },
    {
      photo: 'BackEnd Developer.png',
      name: 'Daud Ki {OutCast D}',
      role: 'Backend Developer',
      status: 'Active',
    },
    {
      photo: 'UI_UX Designer.png',
      name: 'Faustina G {Faustina G}',
      role: 'UI/UX Designer',
      status: 'Active',
    },
    {
      photo: 'DevOps.jpg',
      name: 'Josephat J {Jay Bros}',
      role: 'Founder & DevOps Engineer',
      status: 'Active',
    },
  ];

  const defaultActivities = [
    'New member added to product team.',
    'Content updated in landing page editor.',
    'Media file uploaded to asset library.',
    'Automated backup completed successfully.',
  ];

  const defaultChartData = [420, 680, 860, 920, 1080, 940, 1150, 1300, 1400, 1650];

  function loadMembers() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [...defaultMembers];
      return JSON.parse(saved);
    } catch (error) {
      return [...defaultMembers];
    }
  }

  function saveMembers(members) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
  }

  return {
    fetchMembers() {
      return new Promise((resolve) => {
        resolve(loadMembers());
      });
    },

    addMember(member) {
      return new Promise((resolve) => {
        const members = loadMembers();
        members.push(member);
        saveMembers(members);
        resolve(member);
      });
    },

    updateMember(index, member) {
      return new Promise((resolve) => {
        const members = loadMembers();
        members[index] = member;
        saveMembers(members);
        resolve(member);
      });
    },

    deleteMember(index) {
      return new Promise((resolve) => {
        const members = loadMembers();
        members.splice(index, 1);
        saveMembers(members);
        resolve();
      });
    },

    fetchActivityItems() {
      return new Promise((resolve) => {
        resolve([...defaultActivities]);
      });
    },

    fetchChartData() {
      return new Promise((resolve) => {
        resolve([...defaultChartData]);
      });
    },

    addActivity(item) {
      return new Promise((resolve) => {
        defaultActivities.unshift(item);
        resolve();
      });
    },
  };
})();