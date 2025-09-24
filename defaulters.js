document.addEventListener('DOMContentLoaded', () => {
    // Check if user is logged in
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    // Apply saved theme settings
    const savedSettings = JSON.parse(localStorage.getItem('siteSettings')) || {};
    if (savedSettings.theme) {
        document.body.className = savedSettings.theme;
    }
    // Apply font settings from saved settings
    if (savedSettings.font) {
        document.documentElement.classList.forEach(className => {
            if (className.startsWith('font-')) {
                document.documentElement.classList.remove(className);
            }
        });
        document.documentElement.classList.add(`font-${savedSettings.font}`);
    }

    // Get grade from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const grade = urlParams.get('grade');

    if (!grade) {
        console.error('No grade parameter found in URL');
        return;
    }

    function updateDefaultersTable() {
        const defaultersTableBody = document.getElementById('defaultersTableBody');
        const defaulters = getDefaulters();
        
        defaultersTableBody.innerHTML = defaulters.map((defaulter, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${defaulter.studentNumber}</td>
                <td class="student-name-cell" style="cursor: pointer;" title="عرض الاسم الكامل">${defaulter.name}</td>
                <td>
                    <div class="months-list">
                        ${defaulter.months.map(month => `
                            <span class="month-tag">${getMonthName(month)}</span>
                        `).join('')}
                    </div>
                </td>
                <td>
                    <button class="remove-defaulter" data-id="${defaulter.id}">
                        <i class="fas fa-trash"></i>
                        حذف
                    </button>
                </td>
            </tr>
        `).join('');

        // Add event listeners for student name click to show full name
        document.querySelectorAll('.student-name-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                const studentName = cell.textContent.trim();
                if (studentName) {
                    if (typeof Swal !== 'undefined') {
                        Swal.fire({
                            title: 'الاسم الكامل للطالب',
                            text: studentName,
                            icon: 'info',
                            confirmButtonText: 'حسنًا'
                        });
                    } else {
                        alert(studentName);
                    }
                }
            });
        });

        // Add event listeners for remove buttons
        document.querySelectorAll('.remove-defaulter').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const defaulterId = e.target.dataset.id;
                if (confirm('هل أنت متأكد من حذف هذا الطالب؟')) {
                    removeDefaulter(defaulterId);
                    updateDefaultersTable();
                }
            });
        });
    }

    function getDefaulters() {
        const defaulters = JSON.parse(localStorage.getItem(`defaulters-${grade}`)) || [];
        return defaulters;
    }

    function removeDefaulter(defaulterId) {
        let defaulters = getDefaulters();
        defaulters = defaulters.filter(d => d.id !== defaulterId);
        localStorage.setItem(`defaulters-${grade}`, JSON.stringify(defaulters));

        Toastify({
            text: "تم حذف الطالب من قائمة الممتنعين",
            duration: 3000,
            gravity: "top",
            position: 'right',
            backgroundColor: "#dc3545"
        }).showToast();
    }

    function getMonthName(month) {
        const months = {
            'august': 'أغسطس',  
            'september': 'سبتمبر',
            'october': 'أكتوبر',
            'november': 'نوفمبر',
            'december': 'ديسمبر',
            'january': 'يناير',
            'february': 'فبراير',
            'march': 'مارس',
            'april': 'أبريل',
            'may': 'مايو',
            'june': 'يونيو'
        };
        return months[month] || month;
    }

    // Initialize table
    updateDefaultersTable();

    function showToast(message, backgroundColor) {
        Toastify({
            text: message,
            duration: 3000,
            gravity: "top",
            position: 'right',
            backgroundColor: backgroundColor
        }).showToast();
    }
});