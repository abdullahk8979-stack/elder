/* ============================================
   ELDERLY CAREGIVER MANAGEMENT SYSTEM
   Shared JavaScript Utilities & Data Management
   ============================================ */

// ===== Data Storage & Management =====
const DataManager = {
    // Initialize localStorage with default data
    init() {
        if (!localStorage.getItem('elderlyCareSystem')) {
            const defaultData = {
                users: [
                    { id: 1, name: 'John Smith', role: 'elder', email: 'john@example.com', password: 'elder123' },
                    { id: 2, name: 'Sarah Johnson', role: 'caregiver', email: 'sarah@example.com', password: 'care123' },
                    { id: 3, name: 'Admin User', role: 'admin', email: 'admin@example.com', password: 'admin123' }
                ],
                elders: [
                    { 
                        id: 1, 
                        name: 'John Smith', 
                        age: 78, 
                        caregiverId: 2,
                        location: { lat: 23.8103, lng: 90.4125 }, // Mock GPS - Dhaka
                        healthStatus: 'stable',
                        medications: [
                            { id: 1, name: 'Blood Pressure Medicine', time: '08:00', taken: false },
                            { id: 2, name: 'Vitamin D', time: '12:00', taken: false },
                            { id: 3, name: 'Evening Medicine', time: '20:00', taken: false }
                        ],
                        dailyCheckIn: { date: null, status: null, symptoms: '' },
                        foodOrders: []
                    }
                ],
                caregivers: [
                    { 
                        id: 2, 
                        name: 'Sarah Johnson', 
                        assignedElders: [1],
                        tasks: [
                            { id: 1, elderId: 1, description: 'Morning medication check', completed: false, date: new Date().toISOString().split('T')[0] },
                            { id: 2, elderId: 1, description: 'Health vitals check', completed: false, date: new Date().toISOString().split('T')[0] }
                        ]
                    }
                ],
                emergencies: [],
                foodOrders: [],
                healthReports: []
            };
            localStorage.setItem('elderlyCareSystem', JSON.stringify(defaultData));
        }
    },

    // Get all data
    getData() {
        return JSON.parse(localStorage.getItem('elderlyCareSystem') || '{}');
    },

    // Save data
    saveData(data) {
        localStorage.setItem('elderlyCareSystem', JSON.stringify(data));
    },

    // Get current user
    getCurrentUser() {
        const userId = sessionStorage.getItem('currentUserId');
        if (!userId) return null;
        const data = this.getData();
        return data.users.find(u => u.id === parseInt(userId));
    },

    // Set current user
    setCurrentUser(userId) {
        sessionStorage.setItem('currentUserId', userId);
    },

    // Logout
    logout() {
        sessionStorage.removeItem('currentUserId');
        // User logged out - staying on current page
    },

    // Add emergency
    addEmergency(elderId, type = 'SOS') {
        const data = this.getData();
        const elder = data.elders.find(e => e.id === elderId);
        if (!elder) return;

        const emergency = {
            id: Date.now(),
            elderId: elderId,
            elderName: elder.name,
            type: type,
            location: elder.location,
            timestamp: new Date().toISOString(),
            status: 'active',
            respondedBy: null
        };

        data.emergencies.push(emergency);
        this.saveData(data);
        return emergency;
    },

    // Get active emergencies
    getActiveEmergencies() {
        const data = this.getData();
        return data.emergencies.filter(e => e.status === 'active');
    },

    // Respond to emergency
    respondToEmergency(emergencyId, caregiverId) {
        const data = this.getData();
        const emergency = data.emergencies.find(e => e.id === emergencyId);
        if (emergency) {
            emergency.status = 'responded';
            emergency.respondedBy = caregiverId;
            emergency.responseTime = new Date().toISOString();
            this.saveData(data);
        }
    },

    // Add food order
    addFoodOrder(elderId, order) {
        const data = this.getData();
        const orderData = {
            id: Date.now(),
            elderId: elderId,
            elderName: data.elders.find(e => e.id === elderId)?.name || 'Unknown',
            date: new Date().toISOString().split('T')[0],
            items: order,
            status: 'pending'
        };
        data.foodOrders.push(orderData);
        this.saveData(data);
        return orderData;
    },

    // Get food orders for date
    getFoodOrdersForDate(date) {
        const data = this.getData();
        return data.foodOrders.filter(o => o.date === date);
    },

    // Mark medication as taken
    markMedicationTaken(elderId, medicationId) {
        const data = this.getData();
        const elder = data.elders.find(e => e.id === elderId);
        if (elder) {
            const med = elder.medications.find(m => m.id === medicationId);
            if (med) {
                med.taken = true;
                med.takenAt = new Date().toISOString();
                this.saveData(data);
            }
        }
    },

    // Submit daily check-in
    submitDailyCheckIn(elderId, status, symptoms = '') {
        const data = this.getData();
        const elder = data.elders.find(e => e.id === elderId);
        if (elder) {
            elder.dailyCheckIn = {
                date: new Date().toISOString().split('T')[0],
                status: status,
                symptoms: symptoms,
                timestamp: new Date().toISOString()
            };
            this.saveData(data);
        }
    },

    // Submit health report
    submitHealthReport(elderId, vitals) {
        const data = this.getData();
        const elder = data.elders.find(e => e.id === elderId);
        const report = {
            id: Date.now(),
            elderId: elderId,
            elderName: elder?.name || 'Unknown',
            date: new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString(),
            vitals: vitals,
            submittedBy: this.getCurrentUser()?.id
        };
        data.healthReports.push(report);
        this.saveData(data);
        return report;
    },

    // Complete task
    completeTask(caregiverId, taskId) {
        const data = this.getData();
        const caregiver = data.caregivers.find(c => c.id === caregiverId);
        if (caregiver) {
            const task = caregiver.tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = true;
                task.completedAt = new Date().toISOString();
                this.saveData(data);
            }
        }
    },

    // Assign caregiver to elder
    assignCaregiver(elderId, caregiverId) {
        const data = this.getData();
        const elder = data.elders.find(e => e.id === elderId);
        const caregiver = data.caregivers.find(c => c.id === caregiverId);
        
        if (elder && caregiver) {
            elder.caregiverId = caregiverId;
            if (!caregiver.assignedElders.includes(elderId)) {
                caregiver.assignedElders.push(elderId);
            }
            this.saveData(data);
        }
    }
};

// ===== UI Utilities =====
const UIUtils = {
    // Show notification/alert
    showAlert(message, type = 'info', duration = 3000) {
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.innerHTML = `
            <span class="btn-icon">${this.getAlertIcon(type)}</span>
            <span>${message}</span>
        `;
        document.body.appendChild(alert);
        
        setTimeout(() => {
            alert.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => alert.remove(), 300);
        }, duration);
    },

    getAlertIcon(type) {
        const icons = {
            success: '✓',
            warning: '⚠',
            danger: '✕',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    },

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    },

    // Format time
    formatTime(timeString) {
        return timeString || new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    },

    // Show modal
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    },

    // Hide modal
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
        }
    },

    // Toggle sidebar on mobile
    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        if (sidebar) {
            sidebar.classList.toggle('active');
        }
    }
};

// ===== Authentication =====
const Auth = {
    // Login
    login(email, password) {
        DataManager.init();
        const data = DataManager.getData();
        const user = data.users.find(u => u.email === email && u.password === password);
        
        if (user) {
            DataManager.setCurrentUser(user.id);
            return { success: true, user: user };
        }
        return { success: false, message: 'Invalid email or password' };
    },

    // Register
    register(name, email, password, role) {
        DataManager.init();
        const data = DataManager.getData();
        
        // Check if user exists
        if (data.users.find(u => u.email === email)) {
            return { success: false, message: 'Email already registered' };
        }

        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password,
            role: role
        };

        data.users.push(newUser);
        
        // Create profile based on role
        if (role === 'elder') {
            data.elders.push({
                id: newUser.id,
                name: name,
                age: 0,
                caregiverId: null,
                location: { lat: 23.8103, lng: 90.4125 },
                healthStatus: 'stable',
                medications: [],
                dailyCheckIn: { date: null, status: null, symptoms: '' },
                foodOrders: []
            });
        } else if (role === 'caregiver') {
            data.caregivers.push({
                id: newUser.id,
                name: name,
                assignedElders: [],
                tasks: []
            });
        }

        DataManager.saveData(data);
        DataManager.setCurrentUser(newUser.id);
        return { success: true, user: newUser };
    },

    // Check if user is logged in
    isAuthenticated() {
        return DataManager.getCurrentUser() !== null;
    },

    // Require authentication
    requireAuth(requiredRole = null) {
        const user = DataManager.getCurrentUser();
        if (!user) {
            // No redirect - user not authenticated
            return false;
        }
        if (requiredRole && user.role !== requiredRole) {
            window.location.href = this.getDashboardUrl(user.role);
            return false;
        }
        return true;
    },

    // Get dashboard URL based on role
    getDashboardUrl(role) {
        const urls = {
            elder: 'elder-dashboard.html',
            caregiver: 'caregiver-dashboard.html',
            admin: 'admin-dashboard.html'
        };
        return urls[role] || '';
    }
};

// ===== GPS/Mock Location =====
const LocationService = {
    // Get mock location (for demo)
    getCurrentLocation() {
        // In real app, use navigator.geolocation
        return {
            lat: 23.8103 + (Math.random() * 0.01 - 0.005), // Small random variation
            lng: 90.4125 + (Math.random() * 0.01 - 0.005)
        };
    },

    // Format location for display
    formatLocation(location) {
        return `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`;
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    DataManager.init();
    
    // Mobile menu toggle
    const mobileToggle = document.querySelector('.mobile-menu-toggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', UIUtils.toggleSidebar);
    }

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                overlay.classList.remove('active');
            }
        });
    });

    // Close modals on close button
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal-overlay');
            if (modal) {
                modal.classList.remove('active');
            }
        });
    });
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DataManager, UIUtils, Auth, LocationService };
}

