import React, { useState, useEffect } from 'react';
import axios from "axios";

// --- Mock Data ---
// In a real application, this would come from an API call.
// -- REMOVED MOCK DATA OBJECT --

// --- Helper Functions & Components ---

// Time Ago Formatter
const timeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.round((now - date) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);

    if (seconds < 60) return `${seconds}s ago`;
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
};

// Icons
const AlertIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polyline points="20 6 9 17 4 12"></polyline></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>;
const ChartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>;
const BellIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"></path><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"></path></svg>;


const statusStyles = {
    stable: { bg: 'bg-green-100', text: 'text-green-800', dot: 'bg-green-500' },
    warning: { bg: 'bg-yellow-100', text: 'text-yellow-800', dot: 'bg-yellow-500' },
    critical: { bg: 'bg-red-100', text: 'text-red-800', dot: 'bg-red-500' },
};

// Header Component
const DashboardHeader = ({ nurse }) => {
    // Fallback for nurse's name if it's not provided in the data
    const displayName = nurse?.name || 'there';
    // Cleans up the shift display if it contains 'undefined'
    const displayShift = nurse?.shift?.includes('undefined') ? 'Shift Not Assigned' : nurse.shift;

    return (
        <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-800">Good morning, {displayName}</h1>
            <p className="text-gray-500">Registered Nurse • {displayShift}</p>
        </div>
    );
};

// Stat Card Component
const StatCard = ({ icon, label, value, details, colorClass }) => (
    <div className={`p-4 rounded-xl shadow-sm flex flex-col justify-between ${colorClass}`}>
        <div className="flex items-center justify-between text-gray-700">
            <p className="font-medium">{label}</p>
            {icon}
        </div>
        <div className="mt-4">
            <p className="text-3xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-600">{details}</p>
        </div>
    </div>
);

// Quick Action Button Component
const ActionButton = ({ icon, text, count, isPrimary }) => {
    const baseClasses = "w-full md:w-auto flex-1 text-center px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-transform transform hover:scale-105";
    const primaryClasses = "bg-red-100 text-red-700 border border-red-200";
    const secondaryClasses = "bg-yellow-50 text-yellow-700 border border-yellow-200";
    return (
        <button className={`${baseClasses} ${isPrimary ? primaryClasses : secondaryClasses}`}>
            {icon}
            <span>{text} ({count})</span>
        </button>
    );
};


// Patient List Item Component
const PatientListItem = ({ patient }) => {
    const styles = statusStyles[patient.status] || statusStyles.stable;
    return (
        <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100">
            <div className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${styles.dot}`}></span>
                <div>
                    <p className="font-semibold text-gray-800">{patient.name}</p>
                    <p className="text-sm text-gray-500">{patient.hospitalId}</p>
                </div>
            </div>
            <div className="text-right">
                <p className={`font-semibold ${styles.text}`}>{patient.room}</p>
                <p className="text-sm text-gray-400">{timeAgo(patient.lastUpdate)}</p>
            </div>
        </div>
    );
};

// Notification Item Component
const NotificationItem = ({ notification, isLive }) => {
    const styles = statusStyles[notification.severity] || statusStyles.stable;
    return (
        <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-100">
            <span className={`mt-1 w-2.5 h-2.5 rounded-full ${styles.dot} flex-shrink-0`}></span>
            <div className="flex-1">
                <p className="font-semibold text-gray-800">
                    {notification.patientName} <span className="font-normal text-gray-500">{notification.room}</span>
                </p>
                <p className="text-sm text-gray-600">{notification.param}</p>
                {isLive && (
                    <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-gray-400">{timeAgo(notification.timestamp)}</p>
                        <p className={`text-xs font-bold uppercase ${styles.text}`}>{notification.severity}</p>
                    </div>
                )}
            </div>
            {!isLive && <p className="text-sm text-gray-400">{timeAgo(notification.timestamp)}</p>}
        </div>
    );
};

// Main Dashboard App Component
export default function App() {
    const [dashboardData, setDashboardData] = useState(null);
    const [allNotifications, setAllNotifications] = useState([]);

    useEffect(() => {
        // This effect runs once on component mount to fetch and process data.
        const fetchData = async () => {
            const formData = {
                "id": "68d122362c797434a950cca7"
            };

            try {
                // In a real app, replace this URL with your actual API endpoint
                const response = await axios.post('http://localhost:5000/api/patient/getPatientData', formData, {
                    headers: { 'Content-Type': 'application/json' },
                    withCredentials: true
                });

                if (response.data && response.data.success) {
                    const data = response.data.data;
                    setDashboardData(data);

                    // Process notifications from all patients into a single, sorted list
                    const processedNotifications = data.patients
                        .flatMap(patient =>
                            patient.recentNotifications.map(notification => ({
                                ...notification,
                                patientName: patient.name,
                                room: patient.room,
                            }))
                        )
                        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

                    setAllNotifications(processedNotifications);
                }
            } catch (error) {
                console.error("Error fetching data:", error.response?.data || error.message);
                // Optionally, set an error state here to show an error message in the UI
            }
        };

        fetchData();
    }, []); // Empty dependency array ensures this runs only once.

    if (!dashboardData) {
        return <div className="flex items-center justify-center h-screen bg-pink-50">Loading...</div>;
    }

    const { nurse, stats, patients } = dashboardData;

    return (
        <div className="min-h-screen bg-pink-50/50 font-sans p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <DashboardHeader nurse={nurse} />

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard icon={<AlertIcon />} label="Total Active Alarms" value={stats.criticalAlarms + stats.warningAlarms} details={`${stats.criticalAlarms} Critical`} colorClass="bg-red-100" />
                    <StatCard icon={<CheckIcon />} label="Acknowledged Today" value={stats.acknowledgedToday} details="Good" colorClass="bg-green-100" />
                    <StatCard icon={<ClockIcon />} label="Pending Warnings" value={stats.warningAlarms} details="Warning" colorClass="bg-yellow-100" />
                    <StatCard icon={<ChartIcon />} label="Escalations" value={stats?.escalations ?? 0} details="Monitor" colorClass="bg-blue-100" />
                </div>

                {/* Quick Actions */}
                <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
                     <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path></svg>
                        Quick Actions
                    </h2>
                    <div className="flex flex-col md:flex-row gap-4">
                       <ActionButton icon={<AlertIcon/>} text="Acknowledge All Critical" count={stats.criticalAlarms} isPrimary={true}/>
                       <ActionButton icon={<ClockIcon/>} text="Review Minor Alerts" count={stats.warningAlarms} isPrimary={false}/>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* My Patients */}
                    <div className="lg:col-span-1 bg-white p-4 rounded-xl shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                             <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                            My Patients
                        </h2>
                        <div className="space-y-2">
                            {patients.map(patient => <PatientListItem key={patient.id} patient={patient} />)}
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="lg:col-span-1 bg-white p-4 rounded-xl shadow-sm">
                         <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                           <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>
                            Recent Activity
                        </h2>
                        <div className="space-y-1">
                             {allNotifications.map(n => <NotificationItem key={n.id} notification={n} isLive={false} />)}
                        </div>
                    </div>

                    {/* Live Notifications */}
                    <div className="lg:col-span-1 bg-white p-4 rounded-xl shadow-sm">
                         <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <BellIcon />
                            Live Notifications
                        </h2>
                        <div className="space-y-2">
                            {allNotifications.map(n => <NotificationItem key={n.id} notification={n} isLive={true} />)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}


