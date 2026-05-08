// ===========================
// LOCAL STORAGE KEY
// ===========================

const STORAGE_KEY = 'customerComplaints';

// ===========================
// INITIALIZATION
// ===========================

document.addEventListener('DOMContentLoaded', function() {
    initializeLogin();
    initializeAccountForm();
    loadSubmissions();
});

// ===========================
// LOGIN FORM VALIDATION
// ===========================

function initializeLogin() {
    const loginForm = document.getElementById('loginForm');
    
    if (!loginForm) return;

    loginForm.addEventListener('submit', function(event) {
        event.preventDefault();

        if (!validateLoginForm()) {
            return;
        }

        // Show success message
        showMessage('loginSuccessMsg', true);

        // Clear form after 2 seconds
        setTimeout(() => {
            loginForm.reset();
            hideMessage('loginSuccessMsg');
        }, 2000);
    });

    loginForm.addEventListener('reset', function() {
        clearFormErrors(loginForm);
    });
}

function validateLoginForm() {
    const form = document.getElementById('loginForm');
    let isValid = true;

    // Get fields
    const username = document.getElementById('loginUsername');
    const password = document.getElementById('loginPassword');

    // Clear previous errors
    clearFieldError(username);
    clearFieldError(password);

    // Validate username
    if (!username.value.trim()) {
        showFieldError(username, 'Username is required');
        isValid = false;
    }

    // Validate password
    if (!password.value.trim()) {
        showFieldError(password, 'Password is required');
        isValid = false;
    }

    return isValid;
}

// ===========================
// ACCOUNT & COMPLAINT FORM VALIDATION
// ===========================

function initializeAccountForm() {
    const accountForm = document.getElementById('accountForm');
    
    if (!accountForm) return;

    accountForm.addEventListener('submit', function(event) {
        event.preventDefault();

        if (!validateAccountForm()) {
            return;
        }

        // Collect form data
        const formData = {
            id: Date.now(),
            name: document.getElementById('fullName').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            email: document.getElementById('email').value.trim(),
            vehicle: document.getElementById('vehicle').value,
            complaint: document.getElementById('complaint').value.trim(),
            timestamp: new Date().toLocaleString()
        };

        // Save to localStorage
        saveToLocalStorage(formData);

        // Show success message
        showMessage('formSuccessMsg', true);

        // Clear form after 2 seconds
        setTimeout(() => {
            accountForm.reset();
            hideMessage('formSuccessMsg');
        }, 2000);
    });

    accountForm.addEventListener('reset', function() {
        clearFormErrors(accountForm);
    });
}

function validateAccountForm() {
    const form = document.getElementById('accountForm');
    let isValid = true;

    // Get fields
    const fullName = document.getElementById('fullName');
    const email = document.getElementById('email');
    const phone = document.getElementById('phone');
    const vehicle = document.getElementById('vehicle');
    const complaint = document.getElementById('complaint');

    // Clear previous errors
    clearFieldError(fullName);
    clearFieldError(email);
    clearFieldError(phone);
    clearFieldError(vehicle);
    clearFieldError(complaint);

    // Validate Full Name
    if (!fullName.value.trim()) {
        showFieldError(fullName, 'Full name is required');
        isValid = false;
    } else if (fullName.value.trim().length < 3) {
        showFieldError(fullName, 'Full name must be at least 3 characters');
        isValid = false;
    }

    // Validate Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.value.trim()) {
        showFieldError(email, 'Email address is required');
        isValid = false;
    } else if (!emailRegex.test(email.value.trim())) {
        showFieldError(email, 'Please enter a valid email address');
        isValid = false;
    }

    // Validate Phone
    const phoneRegex = /^\d{10}$/;
    if (!phone.value.trim()) {
        showFieldError(phone, 'Phone number is required');
        isValid = false;
    } else if (!phoneRegex.test(phone.value.trim())) {
        showFieldError(phone, 'Phone must be exactly 10 digits');
        isValid = false;
    }

    // Validate Vehicle
    if (!vehicle.value) {
        showFieldError(vehicle, 'Please select a vehicle type');
        isValid = false;
    }

    // Validate Complaint
    if (!complaint.value.trim()) {
        showFieldError(complaint, 'Complaint description is required');
        isValid = false;
    } else if (complaint.value.trim().length < 10) {
        showFieldError(complaint, 'Complaint must be at least 10 characters');
        isValid = false;
    }

    return isValid;
}

// ===========================
// FIELD VALIDATION HELPERS
// ===========================

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    const feedback = field.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.innerHTML = `<i class="fas fa-exclamation-circle me-1"></i>${message}`;
        feedback.style.display = 'block';
    }
}

function clearFieldError(field) {
    field.classList.remove('is-invalid');
    const feedback = field.nextElementSibling;
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.style.display = 'none';
    }
}

function clearFormErrors(form) {
    const fields = form.querySelectorAll('.is-invalid');
    fields.forEach(field => {
        clearFieldError(field);
    });
}

// ===========================
// MESSAGE DISPLAY
// ===========================

function showMessage(messageId, isSuccess = true) {
    const message = document.getElementById(messageId);
    if (message) {
        message.classList.remove('d-none');
        message.style.animation = 'slideUp 0.4s ease-out';
    }
}

function hideMessage(messageId) {
    const message = document.getElementById(messageId);
    if (message) {
        message.classList.add('d-none');
    }
}

// ===========================
// LOCAL STORAGE OPERATIONS
// ===========================

function saveToLocalStorage(data) {
    let submissions = getSubmissions();
    submissions.push(data);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
    console.log('Data saved to localStorage:', data);
}

function getSubmissions() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function deleteSubmission(id) {
    if (confirm('Are you sure you want to delete this submission?')) {
        let submissions = getSubmissions();
        submissions = submissions.filter(submission => submission.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
        loadSubmissions(); // Refresh table
        showDeleteSuccessMessage();
    }
}

function clearAllData() {
    if (confirm('Are you sure you want to delete ALL submissions? This action cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        loadSubmissions(); // Refresh table
        alert('All data has been cleared successfully!');
    }
}

// ===========================
// LOAD SUBMISSIONS (INDEX PAGE)
// ===========================

function loadSubmissions() {
    const tableBody = document.getElementById('tableBody');
    const noDataMessage = document.getElementById('noDataMessage');

    if (!tableBody) return; // Not on submissions page

    const submissions = getSubmissions();

    if (submissions.length === 0) {
        // Show no data message
        if (noDataMessage) {
            noDataMessage.classList.remove('d-none');
        }
        tableBody.innerHTML = '';
        updateStatistics(0);
        return;
    }

    // Hide no data message
    if (noDataMessage) {
        noDataMessage.classList.add('d-none');
    }

    // Populate table
    tableBody.innerHTML = '';
    submissions.forEach((submission, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="text-center fw-bold">${index + 1}</td>
            <td>${escapeHtml(submission.name)}</td>
            <td>${escapeHtml(submission.phone)}</td>
            <td>${escapeHtml(submission.email)}</td>
            <td><span class="badge bg-info">${escapeHtml(submission.vehicle)}</span></td>
            <td>
                <div class="text-truncate" title="${escapeHtml(submission.complaint)}">
                    ${escapeHtml(submission.complaint.substring(0, 50))}...
                </div>
            </td>
            <td class="text-center">
                <button class="btn btn-sm btn-info me-2" onclick="viewDetails(${submission.id})" title="View Details">
                    <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteSubmission(${submission.id})" title="Delete">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    updateStatistics(submissions.length);
}

function viewDetails(id) {
    const submissions = getSubmissions();
    const submission = submissions.find(s => s.id === id);

    if (submission) {
        const details = `
Full Name: ${submission.name}
Phone: ${submission.phone}
Email: ${submission.email}
Vehicle Type: ${submission.vehicle}
Complaint:
${submission.complaint}
Submitted on: ${submission.timestamp}
        `;
        alert(details);
    }
}

// ===========================
// STATISTICS
// ===========================

function updateStatistics(totalSubmissions) {
    const submissions = getSubmissions();
    const totalElement = document.getElementById('totalSubmissions');
    const latestElement = document.getElementById('latestSubmission');
    const completionElement = document.getElementById('completionRate');

    if (totalElement) {
        totalElement.textContent = totalSubmissions;
    }

    if (latestElement) {
        if (submissions.length > 0) {
            const latest = submissions[submissions.length - 1];
            latestElement.textContent = new Date(latest.timestamp).toLocaleDateString();
        } else {
            latestElement.textContent = '-';
        }
    }

    if (completionElement) {
        const rate = totalSubmissions > 0 ? '100%' : '0%';
        completionElement.textContent = rate;
    }
}

// ===========================
// EXPORT FUNCTIONS
// ===========================

function exportToCSV() {
    const submissions = getSubmissions();

    if (submissions.length === 0) {
        alert('No data to export');
        return;
    }

    // Create CSV header
    let csv = 'ID,Name,Phone,Email,Vehicle,Complaint,Timestamp\n';

    // Add data rows
    submissions.forEach((submission, index) => {
        const complaint = submission.complaint.replace(/"/g, '""'); // Escape quotes
        csv += `${index + 1},"${submission.name}","${submission.phone}","${submission.email}","${submission.vehicle}","${complaint}","${submission.timestamp}"\n`;
    });

    // Create blob and download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `complaints_${Date.now()}.csv`;
    link.click();
}

function printTable() {
    const submissions = getSubmissions();

    if (submissions.length === 0) {
        alert('No data to print');
        return;
    }

    let printWindow = window.open('', '_blank');
    let html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Complaint Submissions Report</title>
            <link href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.0/css/bootstrap.min.css" rel="stylesheet">
            <style>
                body { padding: 20px; }
                table { margin-top: 20px; }
                thead { background-color: #f8f9fa; }
                h2 { color: #333; margin-bottom: 10px; }
                p { color: #666; margin-bottom: 20px; }
            </style>
        </head>
        <body>
            <h2>Complaint Submissions Report</h2>
            <p>Generated on: ${new Date().toLocaleString()}</p>
            <table class="table table-bordered table-striped">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Email</th>
                        <th>Vehicle</th>
                        <th>Complaint</th>
                        <th>Submitted</th>
                    </tr>
                </thead>
                <tbody>
    `;

    submissions.forEach((submission, index) => {
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHtml(submission.name)}</td>
                <td>${escapeHtml(submission.phone)}</td>
                <td>${escapeHtml(submission.email)}</td>
                <td>${escapeHtml(submission.vehicle)}</td>
                <td>${escapeHtml(submission.complaint)}</td>
                <td>${escapeHtml(submission.timestamp)}</td>
            </tr>
        `;
    });

    html += `
                </tbody>
            </table>
            <script>
                window.print();
                window.onafterprint = function() { window.close(); }
            </script>
        </body>
        </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showDeleteSuccessMessage() {
    const alert = document.createElement('div');
    alert.className = 'alert alert-success alert-dismissible fade show';
    alert.innerHTML = `
        <i class="fas fa-check-circle me-2"></i>
        <strong>Deleted!</strong> The submission has been removed successfully.
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    const container = document.querySelector('.container-fluid');
    if (container) {
        container.insertBefore(alert, container.firstChild);
        setTimeout(() => alert.remove(), 3000);
    }
}

// ===========================
// REAL-TIME VALIDATION
// ===========================

// Email validation on blur
const emailInput = document.getElementById('email');
if (emailInput) {
    emailInput.addEventListener('blur', function() {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (this.value && !emailRegex.test(this.value)) {
            showFieldError(this, 'Please enter a valid email address');
        } else {
            clearFieldError(this);
        }
    });
}

// Phone validation on input
const phoneInput = document.getElementById('phone');
if (phoneInput) {
    phoneInput.addEventListener('input', function() {
        // Only allow digits
        this.value = this.value.replace(/[^0-9]/g, '');
    });

    phoneInput.addEventListener('blur', function() {
        const phoneRegex = /^\d{10}$/;
        if (this.value && !phoneRegex.test(this.value)) {
            showFieldError(this, 'Phone must be exactly 10 digits');
        } else {
            clearFieldError(this);
        }
    });
}

// ===========================
// ACCESSIBILITY ENHANCEMENTS
// ===========================

document.addEventListener('keydown', function(event) {
    // Enable form submission with Enter key
    if (event.key === 'Enter') {
        const target = event.target;
        if (target.classList.contains('form-control') || target.classList.contains('form-select')) {
            const form = target.closest('form');
            if (form) {
                const submitBtn = form.querySelector('button[type="submit"]');
                if (submitBtn) {
                    submitBtn.focus();
                }
            }
        }
    }
});

// ===========================
// CONSOLE LOGGING FOR DEBUGGING
// ===========================

console.log('Form Validation System Initialized');
console.log('Total Submissions:', getSubmissions().length);
