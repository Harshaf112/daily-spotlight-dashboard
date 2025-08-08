// Mock data for demonstration
        var mockSubmissions = [
            {
                id: 1,
                title: "Advanced React Performance Optimization Techniques",
                author: "Alex Kumar",
                score: 847,
                submittedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
                preview: "Comprehensive guide covering memo, useMemo, useCallback, code splitting, and bundle optimization strategies for React applications..."
            },
            {
                id: 2,
                title: "Machine Learning Model Deployment with Docker",
                author: "Sarah Chen",
                score: 723,
                submittedAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
                preview: "Step-by-step tutorial on containerizing ML models for production deployment with best practices and monitoring..."
            },
            {
                id: 3,
                title: "CSS Grid Advanced Layout Patterns",
                author: "Mike Rodriguez",
                score: 692,
                submittedAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
                preview: "Exploring complex grid layouts, subgrid properties, and responsive design patterns using modern CSS Grid..."
            }
        ];

        var currentBracketCount = 47;
        var currentWinner = mockSubmissions[0];

        // Serverless function simulation for spotlight selection
        function selectDailySpotlight() {
            var now = new Date();
            var twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
            
            // Filter submissions from last 24 hours
            var recentSubmissions = mockSubmissions.filter(function(sub) {
                return sub.submittedAt >= twentyFourHoursAgo;
            });
            
            if (recentSubmissions.length === 0) {
                return null;
            }
            
            // Sort by score (desc), then by earliest time (asc) for deterministic selection
            recentSubmissions.sort(function(a, b) {
                if (b.score !== a.score) {
                    return b.score - a.score;
                }
                return a.submittedAt - b.submittedAt;
            });
            
            return recentSubmissions[0];
        }

        // Email service integration simulation
        function sendSpotlightNotification(winner) {
            return new Promise(function(resolve, reject) {
                var emailData = {
                    to: winner.author.toLowerCase().replace(' ', '.') + '@example.com',
                    subject: "🏆 You're Today's Daily Spotlight Winner!",
                    template: "spotlight_winner",
                    data: {
                        winnerName: winner.author,
                        submissionTitle: winner.title,
                        score: winner.score,
                        credits: 100,
                        date: new Date().toLocaleDateString(),
                        spotlightUrl: 'https://platform.com/spotlight/' + winner.id
                    }
                };
                
                // Simulate API call
                setTimeout(function() {
                    console.log('Email sent:', emailData);
                    resolve({ success: true, messageId: 'msg_' + Date.now() });
                }, 1000);
            });
        }

        // Cron job simulation (runs at 10:00 IST)
        function scheduledSpotlightSelection() {
            const winner = selectDailySpotlight();
            if (winner) {
                updateSpotlightUI(winner);
                sendSpotlightNotification(winner);
                incrementBracketCounter();
                
                // Log for monitoring
                console.log(`Daily Spotlight selected: ${winner.title} by ${winner.author} (Score: ${winner.score})`);
            }
        }

        // UI update functions
        function updateSpotlightUI(winner) {
            var initials = winner.author.split(' ').map(function(n) { return n[0]; }).join('');
            document.getElementById('winner-avatar').textContent = initials;
            document.getElementById('winner-name').textContent = winner.author;
            document.getElementById('winner-time').textContent = getRelativeTime(winner.submittedAt);
            document.getElementById('submission-title').textContent = '"' + winner.title + '"';
            document.getElementById('submission-score').textContent = winner.score;
            document.getElementById('submission-date').textContent = winner.submittedAt.toLocaleDateString();
            document.getElementById('submission-time').textContent = winner.submittedAt.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });
            document.getElementById('submission-preview').textContent = winner.preview;
        }

        function incrementBracketCounter() {
            currentBracketCount++;
            document.getElementById('bracket-counter').textContent = currentBracketCount;
            var progressPercentage = Math.min((currentBracketCount / 100) * 100, 100);
            document.getElementById('progress-fill').style.width = progressPercentage + '%';
        }

        function getRelativeTime(date) {
            var now = new Date();
            var diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
            if (diffInHours < 1) return 'Just now';
            if (diffInHours === 1) return '1 hour ago';
            return diffInHours + ' hours ago';
        }

        function showToast(message, type) {
            type = type || 'success';
            var toast = document.getElementById('toast');
            toast.querySelector('div:first-child').textContent = 
                type === 'success' ? 'Success!' : 'Action completed';
            toast.querySelector('div:last-child').textContent = message;
            toast.classList.add('show');
            
            setTimeout(function() {
                toast.classList.remove('show');
            }, 3000);
        }

        // Button handlers
        function runSpotlightSelection() {
            var winner = selectDailySpotlight();
            if (winner) {
                updateSpotlightUI(winner);
                currentWinner = winner;
                showToast('Spotlight selection completed successfully');
            } else {
                showToast('No eligible submissions found in the last 24 hours', 'warning');
            }
        }

        function sendTestEmail() {
            sendSpotlightNotification(currentWinner)
                .then(function() {
                    showToast('Test email sent successfully');
                })
                .catch(function(error) {
                    showToast('Failed to send test email', 'error');
                });
        }

        function viewAnalytics() {
            showToast('Analytics view would open here');
            // In a real implementation, this would navigate to analytics page
        }

        // Calculate next selection time
        function updateNextSelectionTime() {
            var now = new Date();
            var tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(10, 0, 0, 0); // 10:00 IST
            
            var timeUntil = tomorrow - now;
            var hoursUntil = Math.floor(timeUntil / (1000 * 60 * 60));
            
            if (hoursUntil < 24) {
                document.getElementById('next-selection').textContent = 
                    'In ' + hoursUntil + ' hours (Tomorrow at 10:00 IST)';
            } else {
                document.getElementById('next-selection').textContent = 
                    'Tomorrow at 10:00 IST';
            }
        }

        // Initialize the dashboard
        function initializeDashboard() {
            updateSpotlightUI(currentWinner);
            updateNextSelectionTime();
            
            // Update next selection time every minute
            setInterval(updateNextSelectionTime, 60000);
            
            // Simulate cron job trigger (for demo purposes)
            // In production, this would be handled by actual cron/scheduled functions
            var now = new Date();
            if (now.getHours() === 10 && now.getMinutes() === 0) {
                scheduledSpotlightSelection();
            }
        }

        // Keyboard accessibility
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                document.getElementById('toast').classList.remove('show');
            }
        });

        // Initialize when DOM is loaded
        document.addEventListener('DOMContentLoaded', initializeDashboard);

        // Export functions for serverless deployment
        if (typeof module !== 'undefined' && module.exports) {
            module.exports = {
                selectDailySpotlight: selectDailySpotlight,
                sendSpotlightNotification: sendSpotlightNotification,
                scheduledSpotlightSelection: scheduledSpotlightSelection
            };
        }