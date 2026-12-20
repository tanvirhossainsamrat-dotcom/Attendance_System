
        // ==========================================
        // STATE & LOCAL STORAGE MANAGEMENT
        // ==========================================
        const STORAGE_KEY = 'attendance_manager_v1';
        const THEME_KEY = 'attendance_manager_theme';

        // Default initial data so the user experiences a classy, populated app immediately
        const defaultData = {
            activeGroup: 'Design & Product',
            groups: {
                'Design & Product': {
                    members: [
                        { id: 'ID-101', name: 'Amina Rahman' },
                        { id: 'ID-102', name: 'Daniel Brooks' },
                        { id: 'ID-103', name: 'Farhana Islam' },
                        { id: 'ID-104', name: 'Lucas Vance' }
                    ],
                    records: {} // Structure: { 'YYYY-MM-DD': { 'ID-101': { status: 'Present', note: '' } } }
                }
            }
        };

        let appData = loadData();
        let currentDate = new Date().toISOString().split('T')[0];

        function loadData() {
            try {
                const raw = localStorage.getItem(STORAGE_KEY);
                return raw ? JSON.parse(raw) : structuredClone(defaultData);
            } catch (e) {
                console.error('Failed to load local data:', e);
                return structuredClone(defaultData);
            }
        }

        function saveData() {
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
            } catch (e) {
                showToast('Storage quota exceeded or unavailable.', 'error');
            }
        }

        // ==========================================
        // INITIALIZATION & THEME
        // ==========================================
        function init() {
            // Default to Dark Mode unless user explicitly chose light
            const savedTheme = localStorage.getItem(THEME_KEY);
            if (savedTheme === 'light') {
                document.documentElement.classList.remove('dark');
            } else {
                document.documentElement.classList.add('dark');
            }

            document.getElementById('datePicker').value = currentDate;
            renderGroups();
            renderRoster();
            lucide.createIcons();
        }

        function toggleTheme() {
            const html = document.documentElement;
            html.classList.toggle('dark');
            localStorage.setItem(THEME_KEY, html.classList.contains('dark') ? 'dark' : 'light');
        }

        // ==========================================
        // UI RENDERING
        // ==========================================
        function renderGroups() {
            const select = document.getElementById('groupSelect');
            select.innerHTML = '';
            Object.keys(appData.groups).forEach(groupName => {
                const option = document.createElement('option');
                option.value = groupName;
                option.textContent = groupName;
                option.className = 'bg-white dark:bg-dark-surface text-slate-900 dark:text-white';
                if (groupName === appData.activeGroup) option.selected = true;
                select.appendChild(option);
            });
        }

        function renderRoster() {
            const group = appData.groups[appData.activeGroup];
            if (!group) return;

            const search = document.getElementById('searchInput').value.toLowerCase();
            const tbody = document.getElementById('rosterBody');
            const emptyState = document.getElementById('emptyState');
            const dayRecords = group.records[currentDate] || {};

            const filteredMembers = group.members.filter(m =>
                m.name.toLowerCase().includes(search) || m.id.toLowerCase().includes(search)
            );

            tbody.innerHTML = '';

            if (filteredMembers.length === 0) {
                emptyState.classList.remove('hidden');
            } else {
                emptyState.classList.add('hidden');
                filteredMembers.forEach(member => {
                    const rec = dayRecords[member.id] || { status: '', note: '' };
                    const tr = document.createElement('tr');
                    tr.className = 'hover:bg-slate-50 dark:hover:bg-dark-hover/60 transition-colors';

                    const statusBtn = (type, activeColor, label) => {
                        const isActive = rec.status === type;
                        return `
                            <button onclick="setAttendance('${member.id}', '${type}')"
                                class="px-3 py-1.5 rounded-lg text-xs font-medium border transition-all active:scale-95 ${
                                    isActive
                                        ? activeColor
                                        : 'border-slate-200 dark:border-dark-border text-slate-500 dark:text-dark-muted hover:text-slate-900 dark:hover:text-white'
                                }">
                                ${label}
                            </button>
                        `;
                    };

                    tr.innerHTML = `
                        <td class="px-6 py-4 font-mono text-xs text-slate-500 dark:text-dark-muted">${escapeHtml(member.id)}</td>
                        <td class="px-6 py-4 font-medium">${escapeHtml(member.name)}</td>
                        <td class="px-6 py-4">
                            <div class="flex items-center justify-center gap-1.5 flex-wrap">
                                ${statusBtn('Present', 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400', 'Present')}
                                ${statusBtn('Absent', 'bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400', 'Absent')}
                                ${statusBtn('Late', 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400', 'Late')}
                                ${statusBtn('Excused', 'bg-sky-500/15 border-sky-500/40 text-sky-600 dark:text-sky-400', 'Excused')}
                            </div>
                        </td>
                        <td class="px-6 py-4">
                            <input type="text" value="${escapeHtml(rec.note || '')}" 
                                onchange="setNote('${member.id}', this.value)"
                                placeholder="Add note..."
                                class="w-full min-w-[140px] bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none text-xs py-1 text-slate-600 dark:text-dark-muted placeholder-slate-400 dark:placeholder-zinc-600">
                        </td>
                        <td class="px-6 py-4 text-right">
                            <button onclick="removeMember('${member.id}')" title="Remove Member" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });
            }

            updateStats();
            lucide.createIcons();
        }

        function updateStats() {
            const group = appData.groups[appData.activeGroup];
            const total = group.members.length;
            const dayRecords = group.records[currentDate] || {};

            let present = 0, absent = 0, late = 0;
            group.members.forEach(m => {
                const status = dayRecords[m.id]?.status;
                if (status === 'Present') present++;
                else if (status === 'Absent') absent++;
                else if (status === 'Late') late++;
            });

            const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

            document.getElementById('statTotal').textContent = total;
            document.getElementById('statPresent').textContent = present;
            document.getElementById('statAbsent').textContent = absent;
            document.getElementById('statLate').textContent = late;
            document.getElementById('statRate').textContent = `${rate}%`;
        }

        // ==========================================
        // ATTENDANCE & MEMBER ACTIONS
        // ==========================================
        function changeGroup(name) {
            appData.activeGroup = name;
            saveData();
            renderRoster();
        }

        function changeDate(dateStr) {
            if (!dateStr) return;
            currentDate = dateStr;
            renderRoster();
        }

        function shiftDate(days) {
            const d = new Date(currentDate);
            d.setDate(d.getDate() + days);
            currentDate = d.toISOString().split('T')[0];
            document.getElementById('datePicker').value = currentDate;
            renderRoster();
        }

        function setAttendance(memberId, status) {
            const group = appData.groups[appData.activeGroup];
            if (!group.records[currentDate]) group.records[currentDate] = {};
            if (!group.records[currentDate][memberId]) group.records[currentDate][memberId] = { status: '', note: '' };

            group.records[currentDate][memberId].status = status;
            saveData();
            renderRoster();
        }

        function setNote(memberId, note) {
            const group = appData.groups[appData.activeGroup];
            if (!group.records[currentDate]) group.records[currentDate] = {};
            if (!group.records[currentDate][memberId]) group.records[currentDate][memberId] = { status: '', note: '' };

            group.records[currentDate][memberId].note = note;
            saveData();
        }

        function markAll(status) {
            const group = appData.groups[appData.activeGroup];
            if (!group.records[currentDate]) group.records[currentDate] = {};
            group.members.forEach(m => {
                const existingNote = group.records[currentDate][m.id]?.note || '';
                group.records[currentDate][m.id] = { status, note: existingNote };
            });
            saveData();
            renderRoster();
            showToast(`Marked all as ${status}`);
        }

        function handleAddMember(e) {
            e.preventDefault();
            const name = document.getElementById('memberName').value.trim();
            const id = document.getElementById('memberId').value.trim();
            const group = appData.groups[appData.activeGroup];

            if (group.members.some(m => m.id === id)) {
                showToast('Member ID already exists!', 'error');
                return;
            }

            group.members.push({ id, name });
            saveData();
            closeModal('addMemberModal');
            e.target.reset();
            renderRoster();
            showToast(`Added ${name}`);
        }

        function removeMember(id) {
            const group = appData.groups[appData.activeGroup];
            group.members = group.members.filter(m => m.id !== id);
            saveData();
            renderRoster();
            showToast('Member removed');
        }

        function handleAddGroup(e) {
            e.preventDefault();
            const name = document.getElementById('groupName').value.trim();
            if (appData.groups[name]) {
                showToast('Group already exists!', 'error');
                return;
            }
            appData.groups[name] = { members: [], records: {} };
            appData.activeGroup = name;
            saveData();
            closeModal('addGroupModal');
            e.target.reset();
            renderGroups();
            renderRoster();
            showToast(`Created group "${name}"`);
        }

        // ==========================================
        // MICROSOFT OFFICE (EXCEL CSV) EXPORT
        // ==========================================
        function downloadCSV(filename, csvContent) {
            // Add UTF-8 BOM (\uFEFF) so Microsoft Excel opens special characters properly
            const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }

        function csvSafe(str) {
            const value = String(str ?? '');
            return `"${value.replace(/"/g, '""')}"`;
        }

        function exportDailyCSV() {
            const group = appData.groups[appData.activeGroup];
            const dayRecords = group.records[currentDate] || {};
            let csv = 'ID,Name,Date,Status,Notes\n';

            group.members.forEach(m => {
                const rec = dayRecords[m.id] || { status: 'Unmarked', note: '' };
                csv += `${csvSafe(m.id)},${csvSafe(m.name)},${csvSafe(currentDate)},${csvSafe(rec.status || 'Unmarked')},${csvSafe(rec.note)}\n`;
            });

            downloadCSV(`Attendance_${appData.activeGroup.replace(/\s+/g, '_')}_${currentDate}.csv`, csv);
            closeModal('exportModal');
            showToast('Exported daily report for Excel');
        }

        function exportFullCSV() {
            const group = appData.groups[appData.activeGroup];
            const dates = Object.keys(group.records).sort();
            let header = ['ID', 'Name', ...dates, 'Present Count', 'Attendance Rate'];
            let csv = header.map(csvSafe).join(',') + '\n';

            group.members.forEach(m => {
                let presentCount = 0;
                const row = [m.id, m.name];
                dates.forEach(d => {
                    const status = group.records[d]?.[m.id]?.status || '';
                    if (status === 'Present' || status === 'Late') presentCount++;
                    row.push(status);
                });
                const rate = dates.length > 0 ? Math.round((presentCount / dates.length) * 100) + '%' : '0%';
                row.push(presentCount, rate);
                csv += row.map(csvSafe).join(',') + '\n';
            });

            downloadCSV(`Attendance_History_${appData.activeGroup.replace(/\s+/g, '_')}.csv`, csv);
            closeModal('exportModal');
            showToast('Exported full history for Excel');
        }

        // JSON Backup & Restore
        function exportBackup() {
            const blob = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Attendance_Manager_Backup_${currentDate}.json`;
            a.click();
            URL.revokeObjectURL(url);
            showToast('Backup file saved locally');
        }

        function importBackup(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = e => {
                try {
                    const parsed = JSON.parse(e.target.result);
                    if (parsed.groups && parsed.activeGroup) {
                        appData = parsed;
                        saveData();
                        renderGroups();
                        renderRoster();
                        showToast('Backup restored successfully');
                    } else {
                        showToast('Invalid backup file format', 'error');
                    }
                } catch {
                    showToast('Failed to read backup file', 'error');
                }
            };
            reader.readAsText(file);
            event.target.value = '';
        }

        // ==========================================
        // MODALS & TOASTS
        // ==========================================
        function openAddMemberModal() { showModal('addMemberModal'); }
        function openAddGroupModal() { showModal('addGroupModal'); }
        function openExportModal() {
            document.getElementById('exportDateLabel').textContent = currentDate;
            showModal('exportModal');
        }

        function showModal(id) {
            const el = document.getElementById(id);
            el.classList.remove('hidden');
            el.classList.add('flex');
        }

        function closeModal(id) {
            const el = document.getElementById(id);
            el.classList.add('hidden');
            el.classList.remove('flex');
        }

        function showToast(message, type = 'success') {
            const container = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            const color = type === 'error'
                ? 'bg-rose-600 text-white'
                : 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border border-zinc-800 dark:border-zinc-200';
            toast.className = `px-4 py-2.5 rounded-xl text-sm font-medium shadow-lg flex items-center gap-2 transition-all transform translate-y-2 opacity-0 ${color}`;
            toast.textContent = message;
            container.appendChild(toast);

            requestAnimationFrame(() => {
                toast.classList.remove('translate-y-2', 'opacity-0');
            });

            setTimeout(() => {
                toast.classList.add('opacity-0', 'translate-y-2');
                setTimeout(() => toast.remove(), 300);
            }, 2600);
        }

        function escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }

        // Start App
        window.onload = init;