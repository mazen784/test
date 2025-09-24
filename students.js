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
    const term = urlParams.get('term'); // Get term from URL

    // Load existing students data
    let students = JSON.parse(localStorage.getItem(`students-${grade}`)) || [];

    // Initialize payments if they don't exist
    students = students.map(student => {
        if (!student.payments) {
            student.payments = {
                'august': false, 'september': false, 'october': false,
                'november': false, 'december': false, 'january': false,
                'february': false, 'march': false, 'april': false,
                'may': false, 'june': false
            };
        }
        return student;
    });

    // Save updated students data
    localStorage.setItem(`students-${grade}`, JSON.stringify(students));

    // Get grade title
    const gradeTitle = document.getElementById('gradeTitle');
    const gradeTitles = {
        'prim1': 'الصف الأول الابتدائي',
        'prim2': 'الصف الثاني الابتدائي',
        'prim3': 'الصف الثالث الابتدائي',
        'prim4': 'الصف الرابع الابتدائي',
        'prim5': 'الصف الخامس الابتدائي',
        'prim6': 'الصف السادس الابتدائي',
        'prep1': 'الصف الأول الاعدادي',
        'prep2': 'الصف الثاني الاعدادي',
        'prep3': 'الصف الثالث الاعدادي',
        'sec1': 'الصف الأول الثانوي',
        'sec2': 'الصف الثاني الثانوي',
        'sec3': 'الصف الثالث الثانوي'
    };

    // Handle custom stages
    if (grade.startsWith('custom')) {
        const customStages = JSON.parse(localStorage.getItem('customStages')) || [];
        const customIndex = parseInt(grade.replace('custom', ''));
        if (customStages[customIndex]) {
            gradeTitle.textContent = customStages[customIndex].name;
        }
    } else {
        gradeTitle.textContent = gradeTitles[grade] || 'إدارة الطلاب';
    }

    // Get elements
    const addStudentModal = document.getElementById('addStudentModal');
    const addNotesModal = document.getElementById('addNotesModal');
    const newNoteModal = document.getElementById('newNoteModal');
    const viewNotesModal = document.getElementById('viewNotesModal');
    const setMonthsModal = document.getElementById('setMonthsModal');
    const closeButtons = document.querySelectorAll('.close-btn');
    const studentsTableBody = document.getElementById('studentsTableBody');
    const addNoteBtn = document.querySelector('.add-note-btn');
    const viewNotesBtn = document.querySelector('.view-notes-btn');

    // Months array based on term
    let months = [];
    const allMonths = ['august', 'september', 'october', 'november', 'december', 'january', 'february', 'march', 'april', 'may', 'june'];

    function determineMonths() {
        const setMonthsBtn = document.getElementById('set-months-btn');
        const termKey = term || 'all';
        if (grade.startsWith('custom')) {
            const savedMonths = JSON.parse(localStorage.getItem(`custom-months-${grade}`));
            months = (savedMonths && savedMonths.length > 0) ? savedMonths : allMonths;
        } else {
            const saved = JSON.parse(localStorage.getItem(`months-${grade}-${termKey}`));
            if (saved && saved.length) {
                months = saved;
            } else if (term === '1') {
                months = ['august','september','october','november','december','january'];
            } else if (term === '2') {
                months = ['january','february','march','april','may','june'];
            } else {
                months = allMonths;
            }
        }
        if (setMonthsBtn) setMonthsBtn.style.display = 'flex';
    }
    
    determineMonths();

    // Add student button
    document.querySelector('.add-student').addEventListener('click', () => {
        addStudentModal.style.display = 'block';
    });

    // Add notes button
    document.querySelector('.add-notes').addEventListener('click', () => {
        addNotesModal.style.display = 'block';
    });

    // Add note button click handler
    if (addNoteBtn) {
        addNoteBtn.addEventListener('click', () => {
            if (newNoteModal) {
                newNoteModal.style.display = 'block';
            }
        });
    }

    // Handle add note button click
    if (addNoteBtn) {
        addNoteBtn.addEventListener('click', () => {
            if (addNotesModal) addNotesModal.style.display = 'none';
            if (newNoteModal) newNoteModal.style.display = 'block';
        });
    }

    // Handle view notes button click
    if (viewNotesBtn) {
        viewNotesBtn.addEventListener('click', () => {
            const urlParams = new URLSearchParams(window.location.search);
            const grade = urlParams.get('grade');
            if (grade) {
                window.location.href = `notes.html?grade=${grade}`;
            }
        });
    }

    // Delete all button
    document.querySelector('.delete-all').addEventListener('click', () => {
        if (confirm('هل أنت متأكد من حذف جميع الطلاب؟')) {
            localStorage.removeItem(`students-${grade}`);
            updateStudentsTable();
            Toastify({
                text: "تم حذف جميع الطلاب بنجاح",
                duration: 3000,
                gravity: "top",
                position: 'right',
                backgroundColor: "#dc3545"
            }).showToast();
        }
    });

    // Close modals
    closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            addStudentModal.style.display = 'none';
            addNotesModal.style.display = 'none';
            newNoteModal.style.display = 'none';
            viewNotesModal.style.display = 'none';
            if (setMonthsModal) setMonthsModal.style.display = 'none';
        });
    });

    // Close modals with close button
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            newNoteModal.style.display = 'none';
            viewNotesModal.style.display = 'none';
            addNotesModal.style.display = 'none';
            if (setMonthsModal) setMonthsModal.style.display = 'none';
        });
    });

    // Close modals when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === newNoteModal) newNoteModal.style.display = 'none';
        if (event.target === viewNotesModal) viewNotesModal.style.display = 'none';
        if (event.target === addNotesModal) addNotesModal.style.display = 'none';
        if (event.target === setMonthsModal) setMonthsModal.style.display = 'none';
    });

    // Add student form submission
    document.getElementById('addStudentForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('studentName');
        const name = nameInput.value.trim();

        if (name) {
            const students = JSON.parse(localStorage.getItem(`students-${grade}`)) || [];

            // Check if the student name already exists
            const isDuplicate = students.some(student => student.name && student.name.trim() === name);

            if (isDuplicate) {
                Toastify({
                    text: "هذا الطالب موجود بالفعل",
                    duration: 3000,
                    gravity: "top",
                    position: 'right',
                    backgroundColor: "#dc3545" // Red for error
                }).showToast();
                return; // Stop the function
            }

            const payments = {};
            allMonths.forEach(month => {
                payments[month] = false;
            });
            
            // Find the first empty slot to add the new student
            const emptyIndex = students.findIndex(student => !student.name);

            if (emptyIndex !== -1) {
                // Add the student to the empty slot
                students[emptyIndex] = { name, payments };
            } else {
                // Add the student to the end of the list if no empty slots
                students.push({ name, payments });
            }
            
            localStorage.setItem(`students-${grade}`, JSON.stringify(students));
            
            document.getElementById('addStudentForm').reset();
            addStudentModal.style.display = 'none';
            updateStudentsTable();

            Toastify({
                text: "تم إضافة الطالب بنجاح",
                duration: 3000,
                gravity: "top",
                position: 'right',
                backgroundColor: "#28a745"
            }).showToast();
        }
    });

    // Add search functionality
    const searchInput = document.getElementById('studentSearch');
    let matchedRows = [];

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.trim();
        const rows = Array.from(studentsTableBody.getElementsByTagName('tr'));
        
        // Clear previous highlights
        matchedRows.forEach(row => {
            row.classList.remove('highlight');
        });
        matchedRows = [];

        // Restore original order if search is empty
        if (!searchTerm) {
            rows.sort((a, b) => {
                const aIndex = parseInt(a.cells[0].querySelector('.student-number').textContent);
                const bIndex = parseInt(b.cells[0].querySelector('.student-number').textContent);
                return aIndex - bIndex;
            });
            
            rows.forEach(row => {
                studentsTableBody.appendChild(row);
            });
            return;
        }

        // Find exact matches
        const matches = rows.filter(row => {
            const studentNumber = row.cells[0].querySelector('.student-number').textContent;
            const studentName = row.cells[1].textContent;
            
            // Check if searching for a number
            if (/^\d+$/.test(searchTerm)) {
                return studentNumber === searchTerm;
            }
            
            // Check for exact character match in name
            return studentName.includes(searchTerm);
        });

        if (matches.length > 0) {
            // Move matches to top and highlight them
            matches.forEach(row => {
                studentsTableBody.insertBefore(row, studentsTableBody.firstChild);
                row.classList.add('highlight');
                matchedRows.push(row);
            });
        } else {
            // Show "no results" toast notification
            showToast("لم يتم العثور على الطالب", "#dc3545");
            
            // Restore original order
            rows.sort((a, b) => {
                const aIndex = parseInt(a.cells[0].querySelector('.student-number').textContent);
                const bIndex = parseInt(b.cells[0].querySelector('.student-number').textContent);
                return aIndex - bIndex;
            });
            
            rows.forEach(row => {
                studentsTableBody.appendChild(row);
            });
        }
    });

    function showToast(message, backgroundColor) {
        if (typeof Toastify === 'function') {
            Toastify({
                text: message,
                duration: 3000,
                gravity: "top",
                position: 'right',
                backgroundColor: backgroundColor
            }).showToast();
        }
    }

    // Handle note type selection
    const typeButtons = document.querySelectorAll('.type-btn');
    const imageInput = document.querySelector('.image-input-container');
    
    typeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            typeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            imageInput.style.display = btn.dataset.type === 'image' ? 'block' : 'none';
            if (btn.dataset.type === 'image') {
                document.getElementById('noteContent').placeholder = 'اكتب وصفاً للصورة...';
            } else {
                document.getElementById('noteContent').placeholder = 'اكتب ملاحظتك هنا...';
            }
        });
    });

    // Handle image preview
    function handleImagePreview(input, previewId) {
        const file = input.files[0];
        const preview = document.getElementById(previewId);
        const noteContent = document.getElementById('noteContent');
        
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
                // Scroll to the note content textarea
                noteContent.scrollIntoView({ behavior: 'smooth' });
            };
            reader.readAsDataURL(file);
        }
    }

    document.getElementById('noteImage').addEventListener('change', function() {
        handleImagePreview(this, 'imagePreview');
    });

    document.getElementById('editNoteImage').addEventListener('change', function() {
        handleImagePreview(this, 'editImagePreview');
    });

    // Add new note
    document.getElementById('addNoteForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const content = document.getElementById('noteContent').value.trim();
        const imageInput = document.getElementById('noteImage');
        const isImageNote = document.querySelector('.type-btn[data-type="image"]').classList.contains('active');
        
        if (content || (isImageNote && imageInput.files[0])) {
            const notes = JSON.parse(localStorage.getItem(`notes-${grade}`)) || [];
            const newNote = {
                id: Date.now(),
                content: content,
                date: new Date().toLocaleDateString('ar-EG'),
                time: new Date().toLocaleTimeString('ar-EG')
            };

            if (isImageNote && imageInput.files[0]) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    newNote.image = e.target.result;
                    notes.push(newNote);
                    localStorage.setItem(`notes-${grade}`, JSON.stringify(notes));
                    
                    // Reset form and close modal
                    document.getElementById('addNoteForm').reset();
                    document.getElementById('imagePreview').innerHTML = '';
                    newNoteModal.style.display = 'none';
                    
                    updateNotesList();
                    
                    Toastify({
                        text: "تم إضافة الملاحظة والصورة بنجاح",
                        duration: 3000,
                        gravity: "top",
                        position: 'right',
                        backgroundColor: "#28a745"
                    }).showToast();
                };
                reader.readAsDataURL(imageInput.files[0]);
            } else {
                notes.push(newNote);
                localStorage.setItem(`notes-${grade}`, JSON.stringify(notes));
                
                // Reset form and close modal
                document.getElementById('addNoteForm').reset();
                newNoteModal.style.display = 'none';
                
                updateNotesList();
                
                Toastify({
                    text: "تم إضافة الملاحظة بنجاح",
                    duration: 3000,
                    gravity: "top",
                    position: 'right',
                    backgroundColor: "#28a745"
                }).showToast();
            }
        }
    });

    // Set Months functionality for custom stages
    const setMonthsBtn = document.getElementById('set-months-btn');
    if (setMonthsBtn) {
        setMonthsBtn.addEventListener('click', () => {
            populateMonthsModal();
            if (setMonthsModal) setMonthsModal.style.display = 'block';
        });
        const setMonthsForm = document.getElementById('setMonthsForm');
        setMonthsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const selected = Array.from(setMonthsForm.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
            if (grade.startsWith('custom')) {
                localStorage.setItem(`custom-months-${grade}`, JSON.stringify(selected));
            } else {
                const termKey = term || 'all';
                localStorage.setItem(`months-${grade}-${termKey}`, JSON.stringify(selected));
            }
            determineMonths();
            updateStudentsTable();
            if (setMonthsModal) setMonthsModal.style.display = 'none';
            showToast("تم تحديث الشهور بنجاح", "#28a745");
        });
    }

    function populateMonthsModal() {
        const container = document.querySelector('.months-checkbox-container');
        const termKey = term || 'all';
        const defaultT1 = ['august','september','october','november','december','january'];
        const defaultT2 = ['january','february','march','april','may','june'];
        const saved = grade.startsWith('custom')
            ? (JSON.parse(localStorage.getItem(`custom-months-${grade}`)) || allMonths)
            : (JSON.parse(localStorage.getItem(`months-${grade}-${termKey}`)) 
                || (term === '1' ? defaultT1 : term === '2' ? defaultT2 : allMonths));
        const monthNames = { 'august':'أغسطس','september':'سبتمبر','october':'أكتوبر','november':'نوفمبر','december':'ديسمبر','january':'يناير','february':'فبراير','march':'مارس','april':'أبريل','may':'مايو','june':'يونيو' };
        container.innerHTML = allMonths.map(m => `
            <label class="month-checkbox">
                <input type="checkbox" value="${m}" ${saved.includes(m) ? 'checked' : ''}>
                <span>${monthNames[m]}</span>
            </label>
        `).join('');
    }

    // Update students table
    function getStudentNotes() {
        return JSON.parse(localStorage.getItem(`student-notes-${grade}`)) || {};
    }

    function saveStudentNotes(notes) {
        localStorage.setItem(`student-notes-${grade}`, JSON.stringify(notes));
    }

    function handleStudentNote(studentIndex, existingNote = '') {
        const noteModal = document.getElementById('studentNoteModal');
        const noteTextarea = document.getElementById('studentNoteText');
        const noteForm = document.getElementById('studentNoteForm');
        
        noteTextarea.value = existingNote;
        noteModal.style.display = 'block';
        
        noteForm.onsubmit = (e) => {
            e.preventDefault();
            const notes = getStudentNotes();
            const noteText = noteTextarea.value.trim();
            
            if (noteText) {
                notes[studentIndex] = noteText;
            } else {
                delete notes[studentIndex];
            }
            
            saveStudentNotes(notes);
            noteModal.style.display = 'none';
            updateStudentsTable();
            
            showToast("تم حفظ الملاحظة بنجاح", "#28a745");
        };
    }

    function updateStudentsTable() {
        const students = JSON.parse(localStorage.getItem(`students-${grade}`)) || [];
        const notes = getStudentNotes();
        const tableHeader = document.getElementById('studentsTableHeader');
        
        const monthNames = {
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

        // Update table header
        let headerHTML = '<th>م</th><th>اسم الطالب</th>';
        months.forEach(month => {
            headerHTML += `<th>${monthNames[month]}</th>`;
        });
        headerHTML += '<th>إجراءات</th>';
        tableHeader.innerHTML = headerHTML;
        
        studentsTableBody.innerHTML = students.map((student, index) => `
            <tr>
                <td data-label="رقم">
                    <span class="student-number">${index + 1}</span>
                    <span class="note-dot ${notes[index + 1] ? 'has-note' : ''}" 
                          data-index="${index + 1}" 
                          title="${notes[index + 1] ? 'عرض الملاحظة' : 'إضافة ملاحظة'}">
                        <i class="fas fa-circle"></i>
                    </span>
                </td>
                <td data-label="اسم الطالب" class="student-name-cell" style="cursor: pointer;" title="عرض الاسم الكامل">${student.name || ''}</td>
                ${months.map(month => `
                    <td data-label="${monthNames[month]}">
                        <div class="payment-circle ${student.payments?.[month] ? 'paid' : ''}" 
                             data-index="${index}" 
                             data-month="${month}">
                            ${student.payments?.[month] ? 'تم الدفع' : ''}
                        </div>
                    </td>
                `).join('')}
                <td data-label="إجراءات" class="student-actions">
                    <button class="student-action-btn edit-btn" title="تعديل">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="student-action-btn delete-btn" title="حذف">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        // Update payment status and save to localStorage
        document.querySelectorAll('.payment-circle').forEach(circle => {
            circle.addEventListener('click', () => {
                const index = parseInt(circle.dataset.index);
                const month = circle.dataset.month;
                const students = JSON.parse(localStorage.getItem(`students-${grade}`)) || [];
                
                if (students[index]) {
                    if (!students[index].payments) {
                        students[index].payments = {};
                    }
                    students[index].payments[month] = !students[index].payments[month];
                    localStorage.setItem(`students-${grade}`, JSON.stringify(students));
                    
                    if (students[index].payments[month]) {
                        circle.classList.add('paid');
                        circle.textContent = 'تم الدفع';
                        
                        // Remove from defaulters if payment is made
                        const defaulters = JSON.parse(localStorage.getItem(`defaulters-${grade}`)) || [];
                        const defaulterIndex = defaulters.findIndex(d => d.studentNumber === (index + 1));
                        
                        if (defaulterIndex !== -1) {
                            const monthIndex = defaulters[defaulterIndex].months.indexOf(month);
                            if (monthIndex !== -1) {
                                defaulters[defaulterIndex].months.splice(monthIndex, 1);
                                
                                // Only remove from defaulters list if no unpaid months remain
                                if (defaulters[defaulterIndex].months.length === 0) {
                                    defaulters.splice(defaulterIndex, 1);
                                }
                                
                                localStorage.setItem(`defaulters-${grade}`, JSON.stringify(defaulters));
                            }
                        }
                    } else {
                        circle.classList.remove('paid');
                        circle.textContent = '';
                        checkDefaulters(); // Call checkDefaulters to update defaulters list
                    }
                }
            });
        });

        // Add edit and delete handlers
        document.querySelectorAll('.edit-btn').forEach((btn, index) => {
            btn.addEventListener('click', () => {
                const students = JSON.parse(localStorage.getItem(`students-${grade}`));
                const newName = prompt('أدخل اسم الطالب الجديد:', students[index].name);
                
                if (newName && newName.trim()) {
                    students[index].name = newName.trim();
                    localStorage.setItem(`students-${grade}`, JSON.stringify(students));
                    updateStudentsTable();
                    
                    Toastify({
                        text: "تم تعديل اسم الطالب بنجاح",
                        duration: 3000,
                        gravity: "top",
                        position: 'right',
                        backgroundColor: "#28a745"
                    }).showToast();
                }
            });
        });

        document.querySelectorAll('.delete-btn').forEach((btn, index) => {
            btn.addEventListener('click', (e) => {
                const row = e.target.closest('tr');
                const index = Array.from(studentsTableBody.children).indexOf(row);
                const students = JSON.parse(localStorage.getItem(`students-${grade}`)) || [];
                
                if (confirm('هل أنت متأكد من حذف هذا الطالب؟')) {
                    // Get the defaulters list
                    const defaulters = JSON.parse(localStorage.getItem(`defaulters-${grade}`)) || [];
                    
                    // Find and remove student from defaulters list
                    const studentDefaulterIndex = defaulters.findIndex(d => d.studentNumber === (index + 1));
                    if (studentDefaulterIndex !== -1) {
                        defaulters.splice(studentDefaulterIndex, 1);
                        localStorage.setItem(`defaulters-${grade}`, JSON.stringify(defaulters));
                    }

                    // Clear the student's name but keep the row
                    students[index].name = '';
                    localStorage.setItem(`students-${grade}`, JSON.stringify(students));
                    updateStudentsTable();
                    
                    Toastify({
                        text: "تم حذف الطالب بنجاح",
                        duration: 3000,
                        gravity: "top",
                        position: 'right',
                        backgroundColor: "#dc3545"
                    }).showToast();
                }
            });
        });

        // Add event listeners for note dots
        document.querySelectorAll('.note-dot').forEach(dot => {
            dot.addEventListener('click', (e) => {
                const index = e.target.closest('.note-dot').dataset.index;
                const notes = getStudentNotes();
                handleStudentNote(index, notes[index] || '');
            });
        });

        // Add event listeners for student name click to show full name
        document.querySelectorAll('.student-name-cell').forEach(cell => {
            cell.addEventListener('click', () => {
                const studentName = cell.textContent.trim();
                if (studentName) {
                    Swal.fire({
                        title: 'الاسم الكامل للطالب',
                        text: studentName,
                        icon: 'info',
                        confirmButtonText: 'حسنًا'
                    });
                }
            });
        });
    }

    document.querySelector('#studentNoteModal .close-btn')?.addEventListener('click', () => {
        document.getElementById('studentNoteModal').style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        const noteModal = document.getElementById('studentNoteModal');
        if (event.target === noteModal) {
            noteModal.style.display = 'none';
        }
    });

    // Update notes list
    function updateNotesList() {
        const notesList = document.getElementById('notesList');
        const notes = JSON.parse(localStorage.getItem(`notes-${grade}`)) || [];
        
        notesList.innerHTML = notes.length ? '' : '<p class="no-notes">لا توجد ملاحظات حتى الآن</p>';
        
        notes.reverse().forEach((note, index) => {
            const noteElement = document.createElement('div');
            noteElement.className = 'note-item';
            noteElement.style.animationDelay = `${index * 0.1}s`; 
            noteElement.innerHTML = `
                <div class="note-date">${note.date} - ${note.time}</div>
                ${note.image ? `<img src="${note.image}" class="note-image" alt="Note Image" loading="lazy">` : ''}
                <div class="note-content">${note.content}</div>
                <div class="note-actions">
                    <button class="note-btn edit-note" data-id="${note.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="note-btn delete-note" data-id="${note.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            notesList.appendChild(noteElement);
        });

        document.querySelectorAll('.note-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const noteItem = e.target.closest('.note-item');
                noteItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            });
        });

        document.querySelectorAll('.edit-note').forEach(btn => {
            btn.addEventListener('click', () => {
                const noteId = parseInt(btn.dataset.id);
                const notes = JSON.parse(localStorage.getItem(`notes-${grade}`)) || [];
                const note = notes.find(n => n.id === noteId);
                
                if (note) {
                    const editModal = document.getElementById('editNoteModal');
                    const editContent = document.getElementById('editNoteContent');
                    const editImageContainer = document.getElementById('editImageContainer');
                    const editImagePreview = document.getElementById('editImagePreview');
                    
                    editContent.value = note.content;
                    if (note.image) {
                        editImageContainer.style.display = 'block';
                        editImagePreview.innerHTML = `<img src="${note.image}" alt="Preview">`;
                    } else {
                        editImageContainer.style.display = 'none';
                        editImagePreview.innerHTML = '';
                    }
                    
                    editModal.style.display = 'block';
                    
                    document.getElementById('editNoteForm').onsubmit = (e) => {
                        e.preventDefault();
                        const newContent = editContent.value.trim();
                        const editImageInput = document.getElementById('editNoteImage');
                        
                        if (newContent) {
                            if (editImageInput.files[0]) {
                                const reader = new FileReader();
                                reader.onload = function(e) {
                                    note.image = e.target.result;
                                    note.content = newContent;
                                    localStorage.setItem(`notes-${grade}`, JSON.stringify(notes));
                                    editModal.style.display = 'none';
                                    updateNotesList();
                                    
                                    Toastify({
                                        text: "تم تحديث الملاحظة بنجاح",
                                        duration: 3000,
                                        gravity: "top",
                                        position: 'right',
                                        backgroundColor: "#28a745"
                                    }).showToast();
                                };
                                reader.readAsDataURL(editImageInput.files[0]);
                            } else {
                                note.content = newContent;
                                localStorage.setItem(`notes-${grade}`, JSON.stringify(notes));
                                editModal.style.display = 'none';
                                updateNotesList();
                                
                                Toastify({
                                    text: "تم تحديث الملاحظة بنجاح",
                                    duration: 3000,
                                    gravity: "top",
                                    position: 'right',
                                    backgroundColor: "#28a745"
                                }).showToast();
                            }
                        }
                    };
                }
            });
        });

        document.querySelectorAll('.delete-note').forEach(btn => {
            btn.addEventListener('click', () => {
                const noteId = parseInt(btn.dataset.id);
                if (confirm('هل أنت متأكد من حذف هذه الملاحظة؟')) {
                    const notes = JSON.parse(localStorage.getItem(`notes-${grade}`)) || [];
                    const updatedNotes = notes.filter(note => note.id !== noteId);
                    localStorage.setItem(`notes-${grade}`, JSON.stringify(updatedNotes));
                    updateNotesList();
                    
                    Toastify({
                        text: "تم حذف الملاحظة بنجاح",
                        duration: 3000,
                        gravity: "top",
                        position: 'right',
                        backgroundColor: "#dc3545"
                    }).showToast();
                }
            });
        });
    }

    // Update the keyboard creation function
    function createVirtualKeyboard() {
        const keyboard = document.querySelector('.virtual-keyboard');
        if (!keyboard) return;

        const keyboardLayout = [
            ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
            ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط', 'ذ'],
            ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ', 'آ'],
            ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0']
        ];

        let currentInput = null;
        keyboard.innerHTML = '';

        keyboardLayout.forEach(row => {
            const keyboardRow = document.createElement('div');
            keyboardRow.className = 'keyboard-row';
            
            row.forEach(key => {
                const keyButton = document.createElement('button');
                keyButton.className = 'keyboard-key';
                keyButton.textContent = key;
                keyButton.type = 'button';
                keyButton.addEventListener('click', () => {
                    if (currentInput) {
                        const start = currentInput.selectionStart;
                        const end = currentInput.selectionEnd;
                        const value = currentInput.value;
                        currentInput.value = value.slice(0, start) + key + value.slice(end);
                        currentInput.focus();
                        currentInput.setSelectionRange(start + 1, start + 1);

                        // Trigger input event for search functionality
                        if (currentInput.id === 'studentSearch') {
                            const event = new Event('input', {
                                bubbles: true,
                                cancelable: true,
                            });
                            currentInput.dispatchEvent(event);
                        }
                    }
                });
                keyboardRow.appendChild(keyButton);
            });
            keyboard.appendChild(keyboardRow);
        });

        // Add control row with backspace and space
        const controlRow = document.createElement('div');
        controlRow.className = 'keyboard-row';

        const backspace = document.createElement('button');
        backspace.className = 'keyboard-key backspace';
        backspace.innerHTML = '<i class="fas fa-backspace"></i>';
        backspace.type = 'button';
        backspace.addEventListener('click', () => {
            if (currentInput) {
                const start = currentInput.selectionStart;
                const end = currentInput.selectionEnd;
                const value = currentInput.value;
                if (start === end && start > 0) {
                    currentInput.value = value.slice(0, start - 1) + value.slice(end);
                    currentInput.setSelectionRange(start - 1, start - 1);
                } else {
                    currentInput.value = value.slice(0, start) + value.slice(end);
                    currentInput.setSelectionRange(start, start);
                }
                currentInput.focus();

                // Trigger input event for search functionality
                if (currentInput.id === 'studentSearch') {
                    const event = new Event('input', {
                        bubbles: true,
                        cancelable: true,
                    });
                    currentInput.dispatchEvent(event);
                }
            }
        });

        const space = document.createElement('button');
        space.className = 'keyboard-key space';
        space.textContent = 'مسافة';
        space.type = 'button';
        space.addEventListener('click', () => {
            if (currentInput) {
                const start = currentInput.selectionStart;
                const end = currentInput.selectionEnd;
                const value = currentInput.value;
                currentInput.value = value.slice(0, start) + ' ' + value.slice(end);
                currentInput.focus();
                currentInput.setSelectionRange(start + 1, start + 1);

                // Trigger input event for search functionality
                if (currentInput.id === 'studentSearch') {
                    const event = new Event('input', {
                        bubbles: true,
                        cancelable: true,
                    });
                    currentInput.dispatchEvent(event);
                }
            }
        });

        controlRow.appendChild(backspace);
        controlRow.appendChild(space);
        keyboard.appendChild(controlRow);

        // Handle keyboard button clicks
        document.querySelectorAll('.keyboard-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetId = btn.dataset.target;
                currentInput = document.getElementById(targetId);
                const keyboardModal = document.getElementById('virtualKeyboardModal');
                if (keyboardModal) {
                    keyboardModal.style.display = 'block';
                    if (currentInput) {
                        currentInput.focus();
                    }
                }
            });
        });

        // Make keyboard draggable
        const keyboardContent = document.querySelector('.keyboard-modal .modal-content');
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;
        let xOffset = 0;
        let yOffset = 0;

        if (keyboardContent) {
            keyboardContent.addEventListener('mousedown', dragStart);
            document.addEventListener('mousemove', drag);
            document.addEventListener('mouseup', dragEnd);
        }

        function dragStart(e) {
            if (e.target.classList.contains('keyboard-key')) return;
            
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;

            if (e.target === keyboardContent || e.target.closest('.keyboard-header')) {
                isDragging = true;
            }
        }

        function drag(e) {
            if (isDragging) {
                e.preventDefault();
                
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;

                xOffset = currentX;
                yOffset = currentY;

                setTranslate(currentX, currentY, keyboardContent);
            }
        }

        function setTranslate(xPos, yPos, el) {
            el.style.transform = `translate(${xPos}px, ${yPos}px)`;
        }

        function dragEnd() {
            initialX = currentX;
            initialY = currentY;
            isDragging = false;
        }

        // Close keyboard when clicking outside
        document.addEventListener('click', (e) => {
            const keyboardModal = document.getElementById('virtualKeyboardModal');
            if (keyboardModal && !e.target.closest('.modal-content') && !e.target.closest('.keyboard-btn')) {
                keyboardModal.style.display = 'none';
            }
        });

        return { setCurrentInput: (input) => { currentInput = input; } };
    }

    // Make sure to create keyboard if needed
    const needsKeyboard = document.querySelector('.virtual-keyboard');
    if (needsKeyboard) {
        createVirtualKeyboard();
    }

    // Get empty cells modal elements
    const emptyCellsModal = document.getElementById('emptyCellsModal');
    const emptyCellsList = document.getElementById('emptyCellsList');
    const emptyCellsBtn = document.querySelector('.empty-cells');

    // Empty cells button click handler
    if (emptyCellsBtn) {
        emptyCellsBtn.addEventListener('click', () => {
            updateEmptyCellsList();
            emptyCellsModal.style.display = 'block';
        });
    }

    // Function to update empty cells list
    function updateEmptyCellsList() {
        const students = JSON.parse(localStorage.getItem(`students-${grade}`)) || [];
        const emptyCells = students
            .map((student, index) => ({ index: index + 1, name: student.name }))
            .filter(student => !student.name);

        if (emptyCellsList) {
            if (emptyCells.length === 0) {
                emptyCellsList.innerHTML = '<div class="empty-message">لا توجد مربعات خالية</div>';
            } else {
                emptyCellsList.innerHTML = emptyCells
                    .map(cell => `
                        <div class="empty-cell-item">
                            <span class="cell-number">المربع رقم: ${cell.index}</span>
                        </div>
                    `).join('');
            }
        }
    }

    // Update empty cells list when adding/editing students
    const originalUpdateStudentsTable = updateStudentsTable;
    updateStudentsTable = function() {
        originalUpdateStudentsTable();
        updateEmptyCellsList();
    };

    // Close empty cells modal with X button
    if (emptyCellsModal) {
        emptyCellsModal.querySelector('.close-btn')?.addEventListener('click', () => {
            emptyCellsModal.style.display = 'none';
        });
    }

    // Close empty cells modal when clicking outside
    window.addEventListener('click', (event) => {
        if (event.target === emptyCellsModal) {
            emptyCellsModal.style.display = 'none';
        }
    });

    // Add empty cells modal to the escape key handler
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && emptyCellsModal) {
            emptyCellsModal.style.display = 'none';
        }
    });

    // Add defaulters button handler
    document.querySelector('.defaulters').addEventListener('click', () => {
        window.location.href = `defaulters.html?grade=${grade}`;
    });

    // Add this function to check for defaulters
    function checkDefaulters() {
        const today = new Date();
        const currentMonth = today.getMonth();
        const students = JSON.parse(localStorage.getItem(`students-${grade}`)) || [];
        const defaulters = JSON.parse(localStorage.getItem(`defaulters-${grade}`)) || [];
        
        const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 
                           'july', 'august', 'september', 'october', 'november', 'december'];
        
        const currentMonthName = monthNames[currentMonth];
        
        students.forEach((student, index) => {
            if (student.name) {
                const indexPlusOne = index + 1;
                const unpaidMonths = [];
                
                // Check for current month if past day 3
                if (today.getDate() >= 3 && !student.payments[currentMonthName]) {
                    unpaidMonths.push(currentMonthName);
                }
                
                // Check for all previous months in the academic year
                monthNames.forEach(month => {
                    const monthIndex = monthNames.indexOf(month);
                    // Only check months up to current month
                    if (monthIndex !== currentMonth && !student.payments[month]) {
                        if ((monthIndex < currentMonth && monthIndex >= 7) || // August to current month
                            (currentMonth < 7 && (monthIndex >= 7 || monthIndex < currentMonth))) { // Wrap around for new year
                            unpaidMonths.push(month);
                        }
                    }
                });
                
                if (unpaidMonths.length > 0) {
                    const existingDefaulter = defaulters.find(d => d.studentNumber === indexPlusOne);
                    
                    if (existingDefaulter) {
                        // Add any new unpaid months
                        unpaidMonths.forEach(month => {
                            if (!existingDefaulter.months.includes(month)) {
                                existingDefaulter.months.push(month);
                            }
                        });
                        // Sort months chronologically from August
                        existingDefaulter.months.sort((a, b) => {
                            let aIndex = monthNames.indexOf(a);
                            let bIndex = monthNames.indexOf(b);
                            // Adjust indices for academic year starting in August
                            aIndex = aIndex < 7 ? aIndex + 12 : aIndex;
                            bIndex = bIndex < 7 ? bIndex + 12 : bIndex;
                            return aIndex - bIndex;
                        });
                    } else {
                        // Create new defaulter entry with sorted months
                        defaulters.push({
                            id: Date.now().toString() + index,
                            studentNumber: indexPlusOne,
                            name: student.name,
                            months: [...unpaidMonths].sort((a, b) => {
                                let aIndex = monthNames.indexOf(a);
                                let bIndex = monthNames.indexOf(b);
                                // Adjust indices for academic year starting in August
                                aIndex = aIndex < 7 ? aIndex + 12 : aIndex;
                                bIndex = bIndex < 7 ? bIndex + 12 : bIndex;
                                return aIndex - bIndex;
                            })
                        });
                    }
                }
            }
        });
        
        localStorage.setItem(`defaulters-${grade}`, JSON.stringify(defaulters));
    }

    setInterval(checkDefaulters, 60000); // Check every minute
    window.addEventListener('focus', checkDefaulters); // Check when window gets focus
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            checkDefaulters();
        }
    });

    // Check for defaulters on page load
    checkDefaulters();

    // Initialize table
    updateStudentsTable();

    document.querySelector('.view-notes-btn').addEventListener('click', () => {
        setTimeout(() => {
            const notesList = document.querySelector('.notes-list');
            if (notesList) {
                notesList.scrollTop = 0;
            }
        }, 100);
    });

    document.addEventListener('keydown', (e) => {
        const notesList = document.querySelector('.notes-list');
        if (notesList && notesList.matches(':hover')) {
            const scrollAmount = 100;
            if (e.key === 'ArrowUp') {
                notesList.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
            } else if (e.key === 'ArrowDown') {
                notesList.scrollBy({ top: scrollAmount, behavior: 'smooth' });
            }
        }
    });

    // Add exam button click handler
    document.querySelector('.exams').addEventListener('click', () => {
        const examsModal = document.getElementById('examsModal');
        if (examsModal) examsModal.style.display = 'block';
    });

    // Handle exam navigation buttons
    document.querySelector('.view-exams-btn')?.addEventListener('click', () => {
        window.location.href = `exams.html?grade=${grade}`;
    });

    document.querySelector('.view-absences-btn')?.addEventListener('click', () => {
        window.location.href = `absences.html?grade=${grade}`;
    });

    // Close exams modal
    document.querySelector('#examsModal .close-btn')?.addEventListener('click', () => {
        document.getElementById('examsModal').style.display = 'none';
    });

    // Close modal when clicking outside
    window.addEventListener('click', (event) => {
        const examsModal = document.getElementById('examsModal');
        if (event.target === examsModal) {
            examsModal.style.display = 'none';
        }
    });

    // Add this event listener for the memos button
    document.querySelector('.memos').addEventListener('click', () => {
        const memosModal = document.getElementById('memosModal');
        if (memosModal) memosModal.style.display = 'block';
    });

    // Add memos modal to close handlers
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const memosModal = document.getElementById('memosModal');
            if (memosModal) memosModal.style.display = 'none';
        });
    });

    // Close memos modal when clicking outside
    window.addEventListener('click', (event) => {
        const memosModal = document.getElementById('memosModal');
        if (event.target === memosModal) {
            memosModal.style.display = 'none';
        }
    });

    // Add memos modal to escape key handler
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            const memosModal = document.getElementById('memosModal');
            if (memosModal) memosModal.style.display = 'none';
        }
    });

    // Handle First and Second Term buttons clicks in memos modal
    document.querySelectorAll('.memos-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const term = btn.classList.contains('first-term') ? '1' : '2';
            window.location.href = `memos.html?grade=${grade}&term=${term}`;
        });
    });

    // Add curriculum button click handler
    document.querySelector('.curriculum-btn')?.addEventListener('click', () => {
        window.location.href = `curriculum.html?grade=${grade}`;
    });
});