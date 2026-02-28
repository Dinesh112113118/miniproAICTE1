// --- Global Utilities ---

function checkUserProfile() {
    const profile = localStorage.getItem('userProfile');
    return profile ? JSON.parse(profile) : null;
}

function saveUserProfile(profileData) {
    localStorage.setItem('userProfile', JSON.stringify(profileData));
}

function setLoading(btnId, spinnerId, textId, isLoading, originalText) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    const spinner = document.getElementById(spinnerId);
    const text = document.getElementById(textId);

    if (isLoading) {
        btn.disabled = true;
        spinner.style.display = 'inline-block';
        text.textContent = 'Generating...';
    } else {
        btn.disabled = false;
        spinner.style.display = 'none';
        text.textContent = originalText;
    }
}

async function handleDownloadPDF(htmlContent) {
    try {
        const response = await fetch('/download_pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ html_content: htmlContent })
        });

        if (!response.ok) throw new Error('Failed to generate PDF');

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'document.pdf';
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Download error:', error);
        alert('Failed to download PDF. See console for details.');
    }
}

async function handleCopyToClipboard(elementId, btn) {
    const content = document.getElementById(elementId).innerText;
    try {
        await navigator.clipboard.writeText(content);
        const originalHtml = btn.innerHTML;
        btn.innerHTML = '<i data-feather="check"></i> Copied!';
        if (typeof feather !== 'undefined') feather.replace();
        setTimeout(() => {
            btn.innerHTML = originalHtml;
            if (typeof feather !== 'undefined') feather.replace();
        }, 2000);
    } catch (err) {
        console.error('Copy failed:', err);
    }
}

// --- Page Specific Logic ---

document.addEventListener('DOMContentLoaded', () => {

    /* 1. HOME / RESUME BUILDER */
    const resumeForm = document.getElementById('resumeForm');
    if (resumeForm) {
        // Pre-fill if exists
        const profile = checkUserProfile();
        if (profile) {
            document.getElementById('name').value = profile.name || '';
            document.getElementById('education').value = profile.education || '';
            document.getElementById('skills').value = profile.skills || '';
            document.getElementById('experience').value = profile.experience || '';
            document.getElementById('projects').value = profile.projects || '';
        }

        resumeForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = {
                name: document.getElementById('name').value,
                education: document.getElementById('education').value,
                skills: document.getElementById('skills').value,
                experience: document.getElementById('experience').value,
                projects: document.getElementById('projects').value,
            };

            saveUserProfile(data);
            setLoading('generateResumeBtn', 'resumeSpinner', 'resumeBtnText', true, 'Generate Resume');

            try {
                const response = await fetch('/generate_resume', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });

                const result = await response.json();
                if (result.success) {
                    localStorage.setItem('generatedResume', result.content);
                    window.location.href = '/resume';
                } else {
                    alert('Error: ' + result.error);
                }
            } catch (err) {
                alert('Something went wrong. Please check your API key and connection.');
            } finally {
                setLoading('generateResumeBtn', 'resumeSpinner', 'resumeBtnText', false, 'Generate Resume');
            }
        });
    }

    /* 2. RESUME OUTPUT PAGE */
    const copyBtn = document.getElementById('copyBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => handleCopyToClipboard('aiOutputContent', copyBtn));
    if (downloadPdfBtn) downloadPdfBtn.addEventListener('click', () => handleDownloadPDF(document.getElementById('aiOutputContent').innerHTML));

    /* 3. COVER LETTER BUILDER */
    const coverLetterForm = document.getElementById('coverLetterForm');
    if (coverLetterForm) {
        const profile = checkUserProfile();
        if (!profile) {
            document.getElementById('missingProfileAlert').style.display = 'block';
            document.getElementById('generateCoverBtn').disabled = true;
        }

        coverLetterForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const jobRole = document.getElementById('jobRole').value;
            const payload = { ...profile, job_role: jobRole };

            setLoading('generateCoverBtn', 'coverSpinner', 'coverBtnText', true, 'Generate Cover Letter');

            try {
                const response = await fetch('/generate_cover_letter', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await response.json();
                if (result.success) {
                    document.getElementById('formCardCover').style.display = 'none';
                    document.getElementById('aiOutputContent').innerHTML = result.content;
                    document.getElementById('outputCardCover').style.display = 'block';
                } else {
                    alert('Error: ' + result.error);
                }
            } catch (err) {
                alert('Request failed');
            } finally {
                setLoading('generateCoverBtn', 'coverSpinner', 'coverBtnText', false, 'Generate Cover Letter');
            }
        });

        document.getElementById('copyBtnCover')?.addEventListener('click', (e) => handleCopyToClipboard('aiOutputContent', e.currentTarget));
        document.getElementById('downloadPdfBtnCover')?.addEventListener('click', () => handleDownloadPDF(document.getElementById('aiOutputContent').innerHTML));
    }

    /* 4. PORTFOLIO BUILDER */
    const portfolioForm = document.getElementById('portfolioForm');
    if (portfolioForm) {
        const profile = checkUserProfile();
        if (!profile) {
            document.getElementById('missingProfileAlertPortfolio').style.display = 'block';
            document.getElementById('generatePortfolioBtn').disabled = true;
        }

        portfolioForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const goals = document.getElementById('careerGoals').value;
            const payload = { ...profile, career_goals: goals };

            setLoading('generatePortfolioBtn', 'portfolioSpinner', 'portfolioBtnText', true, 'Generate Portfolio');

            try {
                const response = await fetch('/generate_portfolio', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
                const result = await response.json();
                if (result.success) {
                    document.getElementById('formCardPortfolio').style.display = 'none';
                    document.getElementById('aiOutputContentPortfolio').innerHTML = result.content;
                    document.getElementById('outputCardPortfolio').style.display = 'block';
                } else {
                    alert('Error: ' + result.error);
                }
            } catch (err) {
                alert('Request failed');
            } finally {
                setLoading('generatePortfolioBtn', 'portfolioSpinner', 'portfolioBtnText', false, 'Generate Portfolio');
            }
        });

        document.getElementById('copyBtnPortfolio')?.addEventListener('click', (e) => handleCopyToClipboard('aiOutputContentPortfolio', e.currentTarget));
        document.getElementById('downloadPdfBtnPortfolio')?.addEventListener('click', () => handleDownloadPDF(document.getElementById('aiOutputContentPortfolio').innerHTML));
    }
});
