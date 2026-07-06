import { useState, useEffect } from 'react';
import axiosInstance from '../axiosInstance.js';

import './ProjectAIInsights.css';

function ProjectAIInsights({ projectId }) {
    const [taskTitle, setTaskTitle] = useState('');
    const [suggestedPriority, setSuggestedPriority] = useState('');
    const [summaryData, setSummaryData] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (projectId) {
            loadProjectInsights();
        }
    }, [projectId]);

    const loadProjectInsights = async () => {
        setLoading(true);
        setError('');

        try {
            const [summaryResponse, dashboardResponse] = await Promise.all([
                axiosInstance.get(`/ai/summary/${projectId}`),
                axiosInstance.get(`/ai/dashboard/${projectId}`)
            ]);

            setSummaryData(summaryResponse.data);
            setDashboardData(dashboardResponse.data);
        } catch (err) {
            setError('Failed loading project insights');
        } finally {
            setLoading(false);
        }
    };

    const handleSuggestPriority = async () => {
        if (!taskTitle) return;

        setLoading(true);
        setError('');

        try {
            const response = await axiosInstance.post('/ai/priority', {
                title: taskTitle
            });

            setSuggestedPriority(response.data.priority);
        } catch (err) {
            setError('Failed analyzing task priority');
        } finally {
            setLoading(false);
        }
    };

    const getProgress = () => {
        if (!dashboardData?.completionRate) return 0;
        return dashboardData.completionRate.toFixed(1);
    };

    return (
        <div className="ai-insights">

            <div className="ai-header">
                <div>
                    <h2>AI Project Insights</h2>
                    <p>Smart analysis, project health and performance overview</p>
                </div>
            </div>

            {error && (
                <div className="ai-error">
                    {error}
                </div>
            )}

            {loading && (
                <div className="ai-loading">
                    Loading insights...
                </div>
            )}

            <div className="ai-priority-card">
                <h3>Automatic Task Priority</h3>

                <div className="ai-priority-row">
                    <input
                        type="text"
                        placeholder="Enter task title..."
                        value={taskTitle}
                        onChange={(e) => setTaskTitle(e.target.value)}
                    />

                    <button onClick={handleSuggestPriority}>
                        Analyze Priority
                    </button>
                </div>

                {suggestedPriority && (
                    <div className={`suggested-priority ${suggestedPriority.toLowerCase()}`}>
                        Suggested Priority: <strong>{suggestedPriority}</strong>
                    </div>
                )}
            </div>

            {summaryData && (
                <div className="ai-summary-card">
                    <h3>Executive Project Summary</h3>

                    <p>{summaryData.summary}</p>

                    <div className="priority-grid">
                        <div className="priority-box high">
                            <span>{summaryData.highPriority}</span>
                            <p>High Priority</p>
                        </div>

                        <div className="priority-box medium">
                            <span>{summaryData.mediumPriority}</span>
                            <p>Medium Priority</p>
                        </div>

                        <div className="priority-box low">
                            <span>{summaryData.lowPriority}</span>
                            <p>Low Priority</p>
                        </div>
                    </div>

                    {summaryData.risks && summaryData.risks.length > 0 && (
                        <div className="risk-box">
                            <h4>Manager Attention Points</h4>

                            <ul>
                                {summaryData.risks.map((risk, index) => (
                                    <li key={index}>{risk}</li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}

            {dashboardData && (
                <div className="analytics-card">
                    <div className="analytics-info">
                        <h3>Project Performance KPIs</h3>

                        <p>Total Tasks: <strong>{dashboardData.totalTasks}</strong></p>
                        <p className="done">Completed: <strong>{dashboardData.completedTasks}</strong></p>
                        <p className="progress">In Progress: <strong>{dashboardData.inProgressTasks}</strong></p>
                        <p className="todo">TODO: <strong>{dashboardData.todoTasks}</strong></p>
                    </div>

                    <div
                        className="progress-circle"
                        style={{ '--progress': `${getProgress()}%` }}
                    >
                        <div className="progress-circle-inner">
                            <strong>{getProgress()}%</strong>
                            <span>Complete</span>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default ProjectAIInsights;